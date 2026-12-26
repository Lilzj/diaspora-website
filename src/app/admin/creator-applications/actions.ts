'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { sendCreatorDecision } from '@/lib/admin/creator-applications';
import { CREATOR_DECISIONS } from '@/lib/admin/creator-decisions';

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Sends a reviewer's decision on a creator's application.
 *
 * <p>
 * A refusal goes back to the form and not through the address, as it does
 * elsewhere in the console. The page is then not drawn again, and what the
 * reviewer wrote stays where it is.
 * </p>
 */
export async function decideCreatorApplication(
  _previous: { error: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const applicationId = String(formData.get('applicationId') ?? '');
  const action = CREATOR_DECISIONS.find((known) => known === formData.get('decision'));

  if (!GUID.test(applicationId)) return { error: 'That is not an application.' };
  if (!action) return { error: 'Choose what to do.' };

  const reason = written(formData.get('reason'));
  const informationRequested = formData.getAll('request').map(written).filter(Boolean);
  const respondBy = String(formData.get('respondBy') ?? '');

  if ((action === 'reject' || action === 'suspend') && !reason) {
    return { error: 'Give a reason. The creator reads it.' };
  }

  if (action === 'more-information' && informationRequested.length === 0) {
    return { error: 'Write what you need from the creator.' };
  }

  // The platform would take a day that has passed, and tell the creator to answer by it.
  if (respondBy && respondBy <= new Date().toISOString().slice(0, 10)) {
    return { error: 'Choose a day after today to answer by.' };
  }

  const outcome = await sendCreatorDecision(applicationId, {
    action,
    ...(reason ? { reason } : {}),
    ...(informationRequested.length > 0 ? { informationRequested } : {}),
    // At ten in the morning UTC it is the same day from Hawaii to New Zealand, and
    // the creator is shown the day where they are.
    ...(respondBy ? { respondBy: `${respondBy}T10:00:00Z` } : {}),
  });

  if (!outcome.ok) return { error: refusal(outcome) };

  revalidatePath('/admin/creator-applications');

  // Taking it up is only the first step, so it stays open. Any other decision takes it off the list.
  if (action === 'review') {
    redirect(`/admin/creator-applications/${applicationId}?done=review`);
  }

  const query = new URLSearchParams({
    done: action === 'reject' && !outcome.data.canAppeal ? 'reject-final' : action,
  });

  // Back to the list as it was filtered.
  const filter = formData.get('filter');
  if (filter) query.set('state', String(filter));

  redirect(`/admin/creator-applications?${query}`);
}

/** A browser counts a line break as one character and sends two, so a text that filled its field was refused. */
function written(value: FormDataEntryValue | null): string {
  return String(value ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
}

/** The platform's own sentence, except where it is written to the creator or says too little. */
function refusal({
  status,
  code,
  message,
}: {
  status: number;
  code?: string;
  message: string;
}): string {
  // No answer is not a no. Sending it again is safe, because a second one is refused.
  if (status === 0) {
    return 'The platform did not answer, so this may not have been recorded. Press the button again: it cannot be recorded twice.';
  }

  switch (code) {
    case 'creator.verification.not-found':
    case 'creator.profile.not-found':
      return 'This application is gone. The creator may have closed their account.';
    case 'creator.verification.invalid-transition':
    // Two reviewers at the same moment: the second one is refused.
    case 'Platform.Resource.ConcurrencyConflict':
      return 'This application has moved on, so that can no longer be done. It may have been decided already. Reload the page to see where it is now.';
    default:
      return message;
  }
}
