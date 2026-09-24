import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  COMMUNITY_LIFE_ACTIONS,
  COMMUNITY_LIFE_OUTCOMES,
  SUBJECT_TYPES,
  communityLifeReports,
  resolveCommunityLifeReport,
} from '@/lib/admin/events';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Events' };

/**
 * Reports about events and the organizations behind them.
 *
 * <p>
 * The queue where the commonest complaint is not abuse. Four committee members
 * posting one festival is a duplicate, and the platform answers that by merging
 * into a surviving listing rather than taking anybody's event down — so the
 * duplicate outcome asks which one survives instead of asking for a punishment.
 * </p>
 */
export default async function EventsModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; error?: string; done?: string }>;
}) {
  const { subject, error, done } = await searchParams;
  const active = SUBJECT_TYPES.includes(subject as (typeof SUBJECT_TYPES)[number])
    ? (subject as string)
    : undefined;

  const { permitted } = await requirePermission('communityLifeModerate', '/admin/events');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Events" />
        <Failure status={403} message="Your account does not hold community-life:moderate." />
      </>
    );
  }

  const result = await communityLifeReports(active);

  async function resolve(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/events?error=${encodeURIComponent(message)}`);

    const reportId = String(formData.get('reportId') ?? '');
    const outcome = String(formData.get('outcome') ?? '');
    const note = String(formData.get('note') ?? '').trim();
    const action = String(formData.get('action') ?? '').trim();
    const mergedIntoSubjectId = String(formData.get('mergedIntoSubjectId') ?? '').trim();

    if (!outcome) back('Choose an outcome.');
    if (!note) back('A note is what the next moderator reads. Write one.');

    // Upholding a duplicate merges, and a merge with nothing to merge into is a
    // takedown wearing a gentler word.
    if (outcome === 'Duplicate' && !mergedIntoSubjectId) {
      back('A duplicate needs the identifier of the listing that survives.');
    }

    const answered = await resolveCommunityLifeReport({
      reportId,
      outcome,
      note,
      action,
      mergedIntoSubjectId,
    });

    if (!answered.ok) {
      back(answered.message);
      return;
    }

    revalidatePath('/admin/events');
    redirect(`/admin/events?done=${encodeURIComponent(outcome.toLowerCase())}`);
  }

  return (
    <>
      <PageHeader
        title="Events"
        lead="Reports about events and organizations. Open and under review, oldest first."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/admin/events"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            active === undefined
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Everything
        </a>
        {SUBJECT_TYPES.map((entry) => (
          <a
            key={entry}
            href={`/admin/events?subject=${entry}`}
            className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
              active === entry
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            {entry}s
          </a>
        ))}
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          Recorded: {done}.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title="Nothing waiting"
          detail="No report about an event or an organization is open."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((report) => (
            <Card key={report.reportId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={report.status === 'Open' ? 'warn' : 'neutral'}>{report.status}</Chip>
                  <Chip tone="neutral">{report.subjectType}</Chip>
                  <Chip tone="bad">{report.reason}</Chip>
                </div>
                <p className="mt-2 text-sm text-stone-700">
                  About <code className="text-[11px]">{report.subjectId}</code> · reported{' '}
                  <When iso={report.createdAt} />
                </p>
                {report.detail ? (
                  <p className="mt-2 text-sm leading-relaxed text-stone-800">{report.detail}</p>
                ) : null}
              </div>

              <form
                action={resolve}
                className="space-y-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
              >
                <input type="hidden" name="reportId" value={report.reportId} />

                <div className="flex flex-wrap gap-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Outcome
                    <select
                      name="outcome"
                      required
                      defaultValue=""
                      className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    >
                      <option value="" disabled>
                        Choose…
                      </option>
                      {COMMUNITY_LIFE_OUTCOMES.map((entry) => (
                        <option key={entry.value} value={entry.value} title={entry.blurb}>
                          {entry.value} — {entry.blurb}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    And the {report.subjectType.toLowerCase()} itself
                    <select
                      name="action"
                      defaultValue=""
                      className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    >
                      {COMMUNITY_LIFE_ACTIONS.map((entry) => (
                        <option key={entry.value} value={entry.value} title={entry.blurb}>
                          {entry.value || 'Leave it alone'} — {entry.blurb}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                  Note
                  <input
                    name="note"
                    required
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="What you found, in a sentence."
                  />
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                  Survives the merge — for a duplicate only
                  <input
                    name="mergedIntoSubjectId"
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-mono text-xs font-medium normal-case tracking-normal text-stone-800"
                    placeholder="The identifier of the listing everybody keeps."
                  />
                <RequiredWhen
                  field="mergedIntoSubjectId"
                  watch="outcome"
                  when={['Duplicate']}
                  hint="A duplicate needs the identifier of the listing that survives."
                />
                </label>

                <button
                  type="submit"
                  className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                >
                  Record
                </button>
              </form>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
