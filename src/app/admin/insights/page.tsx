import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { INSIGHT_ACTIONS, decideInsight, pendingInsights } from '@/lib/admin/neighbourhoods';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Neighbourhood insights' };

/**
 * Members' contributions about a place, waiting to be let through.
 *
 * <p>
 * Nothing in this queue is live: an insight is moderated before it appears. That
 * makes an unworked queue a member's contribution sitting unseen rather than
 * something harmful staying up — a different kind of backlog from reports, and
 * worth saying so the two are not triaged the same way.
 * </p>
 */
export default async function InsightsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { permitted } = await requirePermission('insightModerate', '/admin/insights');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Neighbourhood insights" />
        <Failure status={403} message="Your account does not hold housing:insight:moderate." />
      </>
    );
  }

  const result = await pendingInsights();

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const insightId = String(formData.get('insightId') ?? '');
    const action = String(formData.get('action') ?? '');
    const note = String(formData.get('note') ?? '').trim();

    const back = (message: string): never =>
      redirect(`/admin/insights?error=${encodeURIComponent(message)}`);

    if (!action) back('Choose what to do with it.');

    // The author is told the note, and "no" with nothing after it is not an answer
    // to somebody who took the time to write about where they live.
    if (action === 'Reject' && !note) back('A rejection needs a note — the author reads it.');

    const outcome = await decideInsight(insightId, action, note);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/insights');
    redirect(`/admin/insights?done=${encodeURIComponent(action)}`);
  }

  return (
    <>
      <PageHeader
        title="Neighbourhood insights"
        lead="What members have written about the places they live, waiting to be let through. Nothing here is visible yet."
      />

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
          Insight {done.toLowerCase()}d.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title="Nothing waiting"
          detail="No insight is held back from a neighbourhood page right now."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((insight) => (
            <Card key={insight.id}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone="neutral">{insight.category}</Chip>
                  <Chip tone="warn">{insight.status}</Chip>
                  {insight.endorsementCount > 0 ? (
                    <Chip tone="info">
                      {insight.endorsementCount} member
                      {insight.endorsementCount === 1 ? '' : 's'} agree
                    </Chip>
                  ) : null}
                </div>

                {insight.label ? (
                  <p className="mt-2.5 text-sm font-bold text-stone-900">{insight.label}</p>
                ) : null}
                <p className="mt-1 text-sm leading-relaxed text-stone-800">{insight.body}</p>
                <p className="mt-2 text-xs text-stone-500">
                  Written <When iso={insight.createdAt} /> about area{' '}
                  <code className="text-[11px]">{insight.areaId}</code>
                </p>
              </div>

              <form
                action={decide}
                className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
              >
                <input type="hidden" name="insightId" value={insight.id} />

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
                    {INSIGHT_ACTIONS.map((entry) => (
                      <option key={entry.value} value={entry.value} title={entry.blurb}>
                        {entry.value}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="min-w-[18rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Note — required to reject
                  <input
                    name="note"
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="What the author is told."
                  />
                <RequiredWhen
                  field="note"
                  watch="action"
                  when={['Reject']}
                  hint="A rejection needs a note — the author reads it."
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
