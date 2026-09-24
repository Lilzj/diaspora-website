import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  TRIAGE_ACTIONS,
  TRIAGE_PRIORITIES,
  assignTriageItem,
  decideTriageItem,
  triageQueue,
} from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Triage' };

/**
 * One queue across everything, ordered by what is most overdue.
 *
 * <p>
 * <b>Not another reports page.</b> Housing, marketplace, guides, jobs and
 * community each have their own list of reports about their own things; this is
 * the platform-wide view — one item per piece of content whatever kind it is,
 * carrying a priority, a due time, an automated pre-screen and the author's
 * violation history. It answers "what should I look at next", where the vertical
 * queues answer "what should I do about this".
 * </p>
 *
 * <p>
 * The automated pre-screen is shown as what it is: evidence a person weighs, not
 * a verdict. A moderator who treats a machine's "flagged" as a decision is the
 * failure mode this page is arranged to avoid, so the label sits next to the
 * author's history rather than above the buttons.
 * </p>
 */
export default async function TriagePage({
  searchParams,
}: {
  searchParams: Promise<{ priority?: string; overdue?: string; error?: string; done?: string }>;
}) {
  const { priority, overdue, error, done } = await searchParams;
  const minimumPriority = TRIAGE_PRIORITIES.includes(
    priority as (typeof TRIAGE_PRIORITIES)[number]
  )
    ? priority
    : undefined;

  const overdueOnly = overdue === '1';

  const { session, permitted } = await requirePermission('trustModerate', '/admin/triage');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Triage" />
        <Failure status={403} message="Your account does not hold trust:moderate." />
      </>
    );
  }

  const result = await triageQueue({ overdueOnly, minimumPriority });

  const lateCount = result.ok ? result.data.items.filter((item) => item.isOverdue).length : 0;

  async function take(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/triage?error=${encodeURIComponent(message)}`);

    const itemId = String(formData.get('itemId') ?? '');
    const release = String(formData.get('release') ?? '') === 'yes';

    const outcome = await assignTriageItem(itemId, release);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/triage');
    redirect(`/admin/triage?done=${release ? 'released' : 'taken'}`);
  }

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/triage?error=${encodeURIComponent(message)}`);

    const itemId = String(formData.get('itemId') ?? '');
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (!action) back('Choose what to do with it.');

    // The author is told the reason on a refusal, and "no" with nothing after it
    // is not an answer somebody can act on.
    if ((action === 'Reject' || action === 'Suspend') && !reason) {
      back('Taking something down needs a reason. The author reads it.');
    }

    const outcome = await decideTriageItem(itemId, action, reason);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/triage');
    redirect(`/admin/triage?done=${encodeURIComponent(action.toLowerCase())}`);
  }

  return (
    <>
      <PageHeader
        title="Triage"
        lead="One queue across everything, priority first. What to look at next, rather than what to do about one report."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/admin/triage"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            !minimumPriority && !overdueOnly
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Everything
        </a>
        <a
          href="/admin/triage?overdue=1"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            overdueOnly
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Past its due time
        </a>
        {TRIAGE_PRIORITIES.map((entry) => (
          <a
            key={entry}
            href={`/admin/triage?priority=${entry}`}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
              minimumPriority === entry
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            {entry} and up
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

      {lateCount > 0 && !overdueOnly ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {lateCount} item{lateCount === 1 ? ' is' : 's are'} past the time they were due.
          </b>{' '}
          Something reported and left is still in front of members.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title="Nothing waiting"
          detail="An empty triage queue is the queue working, not a page that failed to load."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((item) => {
            const mine = item.assignedModeratorId === session.userId;

            return (
              <Card key={item.itemId}>
                <div className="border-b border-stone-100 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip
                      tone={
                        item.priority === 'Urgent'
                          ? 'bad'
                          : item.priority === 'High'
                            ? 'warn'
                            : 'neutral'
                      }
                    >
                      {item.priority}
                    </Chip>
                    <Chip tone="neutral">{item.contentType}</Chip>
                    <Chip tone={item.status === 'Pending' ? 'warn' : 'info'}>{item.status}</Chip>
                    {item.isOverdue ? <Chip tone="bad">Overdue</Chip> : null}
                    {item.reportCount > 0 ? (
                      <Chip tone="warn">
                        {item.reportCount} report{item.reportCount === 1 ? '' : 's'}
                      </Chip>
                    ) : null}
                  </div>

                  <p className="mt-2 text-base font-bold text-stone-900">
                    {item.title ?? 'Untitled content'}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    <code className="text-[11px]">{item.contentId}</code> · raised{' '}
                    <When iso={item.createdAt} />
                    {item.dueAt ? (
                      <>
                        {' · due '}
                        <When iso={item.dueAt} />
                      </>
                    ) : null}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {item.authorLevel ? (
                      <Chip tone="info">Author: {item.authorLevel}</Chip>
                    ) : null}
                    {item.authorViolationCount > 0 ? (
                      <Chip tone="bad">
                        {item.authorViolationCount} previous violation
                        {item.authorViolationCount === 1 ? '' : 's'}
                      </Chip>
                    ) : (
                      <span className="text-xs text-stone-500">No previous violations.</span>
                    )}
                  </div>

                  {item.aiReview ? (
                    <p className="mt-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-700">
                      <span className="font-bold">Automated pre-screen:</span>{' '}
                      {item.aiReview.status}
                      {item.aiReview.categories?.length
                        ? ` — ${item.aiReview.categories.join(', ')}`
                        : ''}
                      .{' '}
                      <span className="text-stone-500">
                        Evidence for a person to weigh, not a decision.
                      </span>
                    </p>
                  ) : null}
                </div>

                <div className="divide-y divide-stone-100 border-t border-stone-100 bg-stone-50">
                  <form action={take} className="flex flex-wrap items-center gap-3 px-5 py-3">
                    <input type="hidden" name="itemId" value={item.itemId} />

                    {item.assignedModeratorId ? (
                      <>
                        <span className="text-sm text-stone-600">
                          {mine ? 'You have this one.' : 'Somebody else has this one.'}
                        </span>
                        {mine ? (
                          <button
                            type="submit"
                            name="release"
                            value="yes"
                            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                          >
                            Put it back
                          </button>
                        ) : null}
                      </>
                    ) : (
                      <button
                        type="submit"
                        name="release"
                        value="no"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                      >
                        Take it
                      </button>
                    )}
                  </form>

                  <form action={decide} className="flex flex-wrap items-end gap-3 px-5 py-4">
                    <input type="hidden" name="itemId" value={item.itemId} />

                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Decision
                      <select
                        name="action"
                        required
                        defaultValue=""
                        className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      >
                        <option value="" disabled>
                          Choose…
                        </option>
                        {TRIAGE_ACTIONS.map((entry) => (
                          <option key={entry.value} value={entry.value} title={entry.blurb}>
                            {entry.value} — {entry.blurb}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="min-w-[16rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                      Reason — required to take something down
                      <input
                        name="reason"
                        className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        placeholder="What the author is told."
                      />
                    </label>

                    <button
                      type="submit"
                      className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                    >
                      Record
                    </button>
                  </form>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
