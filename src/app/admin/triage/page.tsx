import Link from 'next/link';

import { CaseControls, CaseNotice } from '@/components/admin/CaseControls';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  CASE_CONTENT_TYPES,
  SECOND_REVIEW_NAMES,
  contentTypeLabel,
  isCaseContentType,
  outcomeName,
} from '@/lib/admin/moderation-reasons';
import { TRIAGE_PRIORITIES, triageQueue } from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Triage' };

/**
 * Every Trust case across the platform, ordered by what is most urgent.
 *
 * <p>
 * <b>Since 7 Nov 2026 this is where reported content is decided — the only
 * place.</b> Each module's own hide, remove and resolve routes are gone; a report
 * anywhere reaches a case here, and a decision on the case is carried out by the
 * module. A decision is an outcome, a reason code and a note of at least ten
 * characters that the owner reads. A removal is a proposal until a different
 * member of staff confirms it, so this page has a view of its own for the cases
 * waiting on that second look.
 * </p>
 *
 * <p>
 * The automated pre-screen is shown as what it is: evidence a person weighs, not
 * a verdict. It sits next to the author's history rather than above the buttons.
 * </p>
 */
export default async function TriagePage({
  searchParams,
}: {
  searchParams: Promise<{
    priority?: string;
    overdue?: string;
    second?: string;
    type?: string;
    error?: string;
    done?: string;
  }>;
}) {
  const { priority, overdue, second, type, error, done } = await searchParams;
  const minimumPriority = TRIAGE_PRIORITIES.includes(
    priority as (typeof TRIAGE_PRIORITIES)[number]
  )
    ? priority
    : undefined;

  const overdueOnly = overdue === '1';
  const awaitingSecondReview = second === '1';
  const targetType = type && isCaseContentType(type) ? type : undefined;

  const { session, permitted } = await requirePermission('trustModerate', '/admin/triage');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Triage" />
        <Failure status={403} message="Your account does not hold trust:moderate." />
      </>
    );
  }

  const result = await triageQueue({ overdueOnly, minimumPriority, targetType, awaitingSecondReview });

  const lateCount = result.ok ? result.data.items.filter((item) => item.isOverdue).length : 0;

  const filters = new URLSearchParams();
  if (minimumPriority) filters.set('priority', minimumPriority);
  if (overdueOnly) filters.set('overdue', '1');
  if (awaitingSecondReview) filters.set('second', '1');
  if (targetType) filters.set('type', targetType);

  const returnTo = `/admin/triage${filters.toString() ? `?${filters}` : ''}`;

  /** A filter link that keeps the module filter, which sits apart from the rest. */
  const link = (extra: Record<string, string>) => {
    const query = new URLSearchParams(extra);
    if (targetType) query.set('type', targetType);
    return `/admin/triage${query.toString() ? `?${query}` : ''}`;
  };

  const pill = (active: boolean) =>
    `rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
      active
        ? 'border-stone-900 bg-stone-900 text-white'
        : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
    }`;

  return (
    <>
      <PageHeader
        title="Triage"
        lead="Every case about members' content, most urgent first. Decisions are made here, with a reason and a note the owner reads; a removal needs a second member of staff."
      >
        <Link
          href="/admin/cases"
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
        >
          Find or open a case
        </Link>
      </PageHeader>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <a href={link({})} className={pill(!minimumPriority && !overdueOnly && !awaitingSecondReview)}>
          Everything
        </a>
        <a href={link({ second: '1' })} className={pill(awaitingSecondReview)}>
          Awaiting a second review
        </a>
        <a href={link({ overdue: '1' })} className={pill(overdueOnly)}>
          Past its due time
        </a>
        {TRIAGE_PRIORITIES.map((entry) => (
          <a key={entry} href={link({ priority: entry })} className={pill(minimumPriority === entry)}>
            {entry} and up
          </a>
        ))}
      </div>

      <form action="/admin/triage" className="mb-5 flex flex-wrap items-end gap-2">
        {minimumPriority ? <input type="hidden" name="priority" value={minimumPriority} /> : null}
        {overdueOnly ? <input type="hidden" name="overdue" value="1" /> : null}
        {awaitingSecondReview ? <input type="hidden" name="second" value="1" /> : null}
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Kind of content
          <select
            name="type"
            defaultValue={targetType ?? ''}
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="">Every kind</option>
            {CASE_CONTENT_TYPES.map((entry) => (
              <option key={entry.value} value={entry.value}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
        >
          Show
        </button>
      </form>

      {awaitingSecondReview ? (
        <p className="mb-5 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">
          Removals proposed, emergency hides and cases staff opened, each waiting for a member of
          staff <b>other than the one who acted</b> to confirm it or put their own choice in its
          place. The platform refuses the same person.
        </p>
      ) : null}

      <CaseNotice error={error} done={done} />

      {lateCount > 0 && !overdueOnly ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {lateCount} case{lateCount === 1 ? ' is' : 's are'} past the time they were due.
          </b>{' '}
          Something reported and left is still in front of members.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title={awaitingSecondReview ? 'Nothing waiting for a second review' : 'Nothing waiting'}
          detail="An empty queue is the queue working, not a page that failed to load."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((item) => (
            <Card key={item.itemId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip
                    tone={
                      item.priority === 'Urgent' ? 'bad' : item.priority === 'High' ? 'warn' : 'neutral'
                    }
                  >
                    {item.priority}
                  </Chip>
                  <Chip tone="neutral">{contentTypeLabel(item.targetType ?? item.contentType)}</Chip>
                  {item.secondReview !== 'None' ? (
                    <Chip tone="warn">{SECOND_REVIEW_NAMES[item.secondReview] ?? item.secondReview}</Chip>
                  ) : null}
                  {item.currentOutcome ? (
                    <Chip tone="info">{outcomeName(item.currentOutcome)}</Chip>
                  ) : null}
                  {item.staffInitiated ? <Chip tone="info">Opened by staff</Chip> : null}
                  {item.hiddenAutomatically ? <Chip tone="bad">Hidden automatically</Chip> : null}
                  {item.reviewRequestedAt ? <Chip tone="warn">Owner asked for a review</Chip> : null}
                  {item.isOverdue ? <Chip tone="bad">Overdue</Chip> : null}
                  {item.reportCount > 0 ? (
                    <Chip tone="warn">
                      {item.reportCount} report{item.reportCount === 1 ? '' : 's'}
                    </Chip>
                  ) : null}
                </div>

                <p className="mt-2 text-base font-bold text-stone-900">
                  <Link
                    href={`/admin/cases/${item.itemId}?from=${encodeURIComponent(returnTo)}`}
                    className="underline-offset-2 hover:underline"
                  >
                    {item.title ?? 'Untitled content'}
                  </Link>
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  {item.reasonLabel ? <>Reported as {item.reasonLabel} · </> : null}
                  raised <When iso={item.createdAt} />
                  {item.dueAt ? (
                    <>
                      {' · due '}
                      <When iso={item.dueAt} />
                    </>
                  ) : null}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {item.authorLevel ? <Chip tone="info">Author: {item.authorLevel}</Chip> : null}
                  {item.authorViolationCount > 0 ? (
                    <Chip tone="bad">
                      {item.authorViolationCount} previous violation
                      {item.authorViolationCount === 1 ? '' : 's'}
                    </Chip>
                  ) : (
                    <span className="text-xs text-stone-500">No previous violations.</span>
                  )}
                  <Link
                    href={`/admin/cases/${item.itemId}?from=${encodeURIComponent(returnTo)}`}
                    className="ml-auto text-sm font-bold text-amber-700 underline-offset-2 hover:underline"
                  >
                    Reports and decisions →
                  </Link>
                </div>

                {item.aiReview ? (
                  <p className="mt-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-700">
                    <span className="font-bold">Automated pre-screen:</span> {item.aiReview.status}
                    {item.aiReview.flags?.length ? ` — ${item.aiReview.flags.join(', ')}` : ''}.{' '}
                    <span className="text-stone-500">
                      Evidence for a person to weigh, not a decision.
                    </span>
                  </p>
                ) : null}
              </div>

              <CaseControls item={item} userId={session.userId} returnTo={returnTo} compact />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
