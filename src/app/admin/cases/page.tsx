import Link from 'next/link';
import { redirect } from 'next/navigation';

import { CaseNotice } from '@/components/admin/CaseControls';
import { Card, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  CASE_CONTENT_TYPES,
  MINIMUM_NOTE_LENGTH,
  MODERATION_REASONS,
  contentTypeLabel,
  isCaseContentType,
  outcomeName,
} from '@/lib/admin/moderation-reasons';
import { findModerationCase } from '@/lib/admin/trust';

import { openCase } from './actions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Find a case' };

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A page inside the console to go back to, or nothing. */
function consolePath(value: string | undefined): string | null {
  return value && value.startsWith('/admin/') && !value.startsWith('//') ? value : null;
}

/**
 * The way from a piece of content to its Trust case.
 *
 * <p>
 * A module page links here with the content's type and identifier. An open case
 * is where the moderator belongs, so they are taken straight to it. With no case,
 * or only a closed one, this is where staff open one — with a reason and a note,
 * and knowing that opening a case changes nothing about the content: it lists it,
 * and a second member of staff checks it within seven days.
 * </p>
 */
export default async function FindCasePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; id?: string; from?: string; error?: string; done?: string }>;
}) {
  const { type, id, from, error, done } = await searchParams;
  const { permitted } = await requirePermission('trustModerate', '/admin/cases');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Find a case" />
        <Failure status={403} message="Your account does not hold trust:moderate." />
      </>
    );
  }

  const back = consolePath(from);
  const valid = Boolean(type && id && isCaseContentType(type) && GUID.test(id));

  const found = valid ? await findModerationCase(type!, id!) : null;

  if (found?.ok && found.data.status !== 'Resolved') {
    redirect(`/admin/cases/${found.data.itemId}${back ? `?from=${encodeURIComponent(back)}` : ''}`);
  }

  const here = `/admin/cases?${new URLSearchParams({
    type: type ?? '',
    id: id ?? '',
    ...(back ? { from: back } : {}),
  })}`;

  return (
    <>
      <PageHeader
        title="Find a case"
        lead="Every decision on a member's content is made on its Trust case. Find the one about a piece of content, or open one."
      >
        {back ? (
          <Link
            href={back}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
          >
            Back
          </Link>
        ) : null}
      </PageHeader>

      <CaseNotice error={error} done={done} />

      <form action="/admin/cases" className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Kind of content
          <select
            name="type"
            defaultValue={type && isCaseContentType(type) ? type : ''}
            required
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="" disabled>
              Choose…
            </option>
            {CASE_CONTENT_TYPES.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-[20rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
          Its identifier
          <input
            name="id"
            defaultValue={id ?? ''}
            required
            className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-mono text-xs font-medium normal-case tracking-normal text-stone-800"
          />
        </label>
        {back ? <input type="hidden" name="from" value={back} /> : null}
        <button
          type="submit"
          className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
        >
          Find
        </button>
      </form>

      {!valid ? (
        type || id ? (
          <Failure message="That is not a kind of content a case can be about, or not an identifier." />
        ) : null
      ) : found && !found.ok && found.status !== 404 ? (
        <Failure message={found.message} status={found.status} />
      ) : (
        <Card>
          <div className="border-b border-stone-100 px-5 py-4">
            <h2 className="text-sm font-bold text-stone-900">
              No open case about this {contentTypeLabel(type).toLowerCase()}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              <code className="text-[11px]">{id}</code>
            </p>
            {found?.ok ? (
              <p className="mt-2 text-sm text-stone-700">
                The last case about it, opened <When iso={found.data.createdAt} />, is closed:{' '}
                {outcomeName(found.data.currentOutcome).toLowerCase()}.{' '}
                <Link
                  href={`/admin/cases/${found.data.itemId}`}
                  className="font-bold text-amber-700 underline-offset-2 hover:underline"
                >
                  Read it
                </Link>
              </p>
            ) : (
              <p className="mt-2 text-sm text-stone-700">There has never been a case about it.</p>
            )}
          </div>

          <form action={openCase} className="space-y-3 bg-stone-50 px-5 py-4">
            <input type="hidden" name="contentType" value={type} />
            <input type="hidden" name="contentId" value={id} />
            <input type="hidden" name="returnTo" value={here} />
            {back ? <input type="hidden" name="from" value={back} /> : null}

            <p className="text-sm text-stone-700">
              Open a case with no report when you found the problem yourself. It changes nothing
              about the content: it lists the case, and a second member of staff must check it
              within 7 days. You decide on it next.
            </p>

            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
              Reason
              <select
                name="reasonCode"
                required
                defaultValue=""
                className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
              >
                <option value="" disabled>
                  Choose…
                </option>
                {MODERATION_REASONS.map((reason) => (
                  <option key={reason.code} value={reason.code}>
                    {reason.name}
                    {reason.emergency ? ' · emergency' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
              What you found, and where — at least {MINIMUM_NOTE_LENGTH} characters
              <textarea
                name="note"
                required
                minLength={MINIMUM_NOTE_LENGTH}
                maxLength={1000}
                rows={3}
                className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                placeholder="The second member of staff reads this when they check the case."
              />
            </label>

            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              Open a case
            </button>
          </form>
        </Card>
      )}
    </>
  );
}
