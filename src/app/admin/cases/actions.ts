'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import {
  MINIMUM_NOTE_LENGTH,
  isCaseContentType,
  isOutcome,
  isReasonCode,
} from '@/lib/admin/moderation-reasons';
import {
  CASE_ALREADY_OPEN,
  assignTriageItem,
  decideTriageItem,
  openModerationCase,
  secondReviewTriageItem,
} from '@/lib/admin/trust';

/**
 * The four things staff do to a Trust case, shared by the triage queue and the
 * case page so the two cannot drift apart.
 *
 * <p>
 * Each one goes back where it came from. The form says where, and only a path
 * inside the console is honoured — a form is something anybody can post to, and
 * a redirect taken from it unchecked would send a moderator anywhere.
 * </p>
 */

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function returnPath(formData: FormData): string {
  const asked = String(formData.get('returnTo') ?? '');

  return asked.startsWith('/admin/') && !asked.startsWith('//') && !/[\\\s]/.test(asked)
    ? asked
    : '/admin/triage';
}

function withParam(path: string, key: string, value: string): string {
  // Drop any earlier notice, so a done after an error does not show both.
  const [base, query = ''] = path.split('?');
  const params = new URLSearchParams(query);
  params.delete('error');
  params.delete('done');
  params.set(key, value);

  return `${base}?${params}`;
}

function failWith(path: string, message: string): never {
  redirect(withParam(path, 'error', message));
}

function succeed(path: string, done: string): never {
  revalidatePath('/admin/triage');
  revalidatePath('/admin/cases', 'layout');
  redirect(withParam(path, 'done', done));
}

function readNote(formData: FormData, path: string): string {
  const note = String(formData.get('note') ?? '').trim();

  if (note.length < MINIMUM_NOTE_LENGTH) {
    failWith(
      path,
      `A note of at least ${MINIMUM_NOTE_LENGTH} characters is required: it is what the owner reads.`
    );
  }

  return note;
}

/** Takes a case, or puts it back. */
export async function takeCase(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const itemId = String(formData.get('itemId') ?? '');
  const release = String(formData.get('release') ?? '') === 'yes';

  if (!GUID.test(itemId)) failWith(path, 'That is not a case.');

  const outcome = await assignTriageItem(itemId, release);

  if (!outcome.ok) failWith(path, outcome.message);

  succeed(path, release ? 'released' : 'taken');
}

/** Decides a case. A removal comes back as a proposal, and the notice says so. */
export async function decideCase(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const itemId = String(formData.get('itemId') ?? '');
  const outcome = String(formData.get('outcome') ?? '');
  const reasonCode = String(formData.get('reasonCode') ?? '');

  if (!GUID.test(itemId)) failWith(path, 'That is not a case.');
  if (!isOutcome(outcome)) failWith(path, 'Choose what the decision is.');
  if (!isReasonCode(reasonCode)) failWith(path, 'Choose the reason.');

  const note = readNote(formData, path);

  const answered = await decideTriageItem(itemId, { outcome, reasonCode, note });

  if (!answered.ok) failWith(path, answered.message);

  const after = answered.data;

  // What the platform says happened, not what was asked for: a removal is a
  // proposal, and a hide for an emergency reason waits on a second look.
  const done =
    outcome === 'Remove'
      ? 'removal-proposed'
      : outcome === 'HidePendingReview'
        ? after?.secondReview === 'EmergencyHide'
          ? 'hidden-emergency'
          : 'hidden'
        : outcome === 'Restore'
          ? 'restored'
          : 'no-action';

  succeed(path, done);
}

/** A second member of staff confirms, or puts their own choice in its place. */
export async function secondReviewCase(formData: FormData): Promise<void> {
  const path = returnPath(formData);
  const itemId = String(formData.get('itemId') ?? '');
  const kind = String(formData.get('kind') ?? '');
  const confirm = String(formData.get('confirm') ?? '') === 'yes';
  const instead = String(formData.get('instead') ?? '');

  if (!GUID.test(itemId)) failWith(path, 'That is not a case.');

  if (!confirm && kind === 'RemovalProposal' && !['HidePendingReview', 'NoAction', 'Restore'].includes(instead)) {
    failWith(path, 'Declining a removal needs what happens instead.');
  }

  const note = readNote(formData, path);

  const answered = await secondReviewTriageItem(itemId, {
    confirm,
    instead: !confirm && kind === 'RemovalProposal' ? instead : undefined,
    note,
  });

  if (!answered.ok) failWith(path, answered.message);

  const done =
    kind === 'RemovalProposal'
      ? confirm
        ? 'removal-confirmed'
        : `removal-declined-${instead}`
      : confirm
        ? 'second-confirmed'
        : 'second-overruled';

  succeed(path, done);
}

/**
 * Opens a case with no report. When the platform says one is already open, the
 * moderator is taken to it rather than told to go and find it.
 */
export async function openCase(formData: FormData): Promise<void> {
  const contentType = String(formData.get('contentType') ?? '');
  const contentId = String(formData.get('contentId') ?? '');
  const reasonCode = String(formData.get('reasonCode') ?? '');
  const from = String(formData.get('from') ?? '');

  const here = returnPath(formData);

  if (!isCaseContentType(contentType) || !GUID.test(contentId)) {
    failWith(here, 'That is not content a case can be about.');
  }

  if (!isReasonCode(reasonCode)) failWith(here, 'Choose the reason.');

  const note = readNote(formData, here);

  const opened = await openModerationCase({ contentType, contentId, reasonCode, note });

  const suffix = from.startsWith('/admin/') && !from.startsWith('//') ? `&from=${encodeURIComponent(from)}` : '';

  if (!opened.ok) {
    const existing = opened.code === CASE_ALREADY_OPEN ? GUID.exec(opened.message.match(/\(([^)]+)\)/)?.[1] ?? '') : null;

    if (existing) redirect(`/admin/cases/${existing[0]}?done=already-open${suffix}`);

    failWith(here, opened.message);
  }

  revalidatePath('/admin/triage');
  redirect(`/admin/cases/${opened.data.itemId}?done=opened${suffix}`);
}
