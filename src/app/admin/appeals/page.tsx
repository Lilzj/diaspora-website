import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  APPEAL_DECISIONS,
  APPEAL_STATUSES,
  APPEAL_TYPES,
  appealQueue,
  reviewAppeal,
} from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Appeals' };

/**
 * Members contesting a decision somebody here made.
 *
 * <p>
 * An appeal is the one queue where the platform is checking its own work, so the
 * explanation is mandatory: whatever is written here is what the member reads,
 * and "rejected" with nothing after it is not an answer.
 * </p>
 */
export default async function AppealsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; page?: string; error?: string }>;
}) {
  const { status, type, page, error } = await searchParams;
  const { permitted } = await requirePermission('reviewAppeal', '/admin/appeals');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Appeals" />
        <Failure status={403} message="Your account does not hold trust:appeal:review." />
      </>
    );
  }

  const result = await appealQueue({ status, type, page: Number(page ?? '1') || 1 });

  async function decideAppeal(formData: FormData): Promise<void> {
    'use server';

    const appealId = String(formData.get('appealId') ?? '');
    const decision = String(formData.get('decision') ?? '');
    const explanation = String(formData.get('explanation') ?? '').trim();

    const back = (message: string): never =>
      redirect(`/admin/appeals?error=${encodeURIComponent(message)}`);

    if (!appealId || !decision) back('Choose a decision.');

    // The platform requires an explanation and the member is shown it. An appeal
    // answered with silence is the thing appeals exist to stop.
    if (!explanation) back('Write the explanation — the member reads it.');

    const outcome = await reviewAppeal(appealId, decision, explanation);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/appeals');
  }

  return (
    <>
      <PageHeader
        title="Appeals"
        lead="Members contesting a verification, a moderation decision, a suspension or a refusal to publish. This is the platform marking its own homework, so every answer carries an explanation."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      <form className="mb-4 flex flex-wrap items-end gap-3" action="/admin/appeals">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Type
          <select
            name="type"
            defaultValue={type ?? ''}
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="">Any</option>
            {APPEAL_TYPES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Status
          <select
            name="status"
            defaultValue={status ?? ''}
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="">Any</option>
            {APPEAL_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
        >
          Apply
        </button>
      </form>

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty title="No appeals waiting" detail="Nobody is contesting a decision right now." />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((appeal) => {
            const open = ['Pending', 'UnderReview', 'Escalated'].includes(appeal.status);

            return (
              <Card key={appeal.appealId}>
                <div className="border-b border-stone-100 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="neutral">{appeal.type}</Chip>
                    <Chip tone={appeal.status === 'Escalated' ? 'bad' : open ? 'warn' : 'good'}>
                      {appeal.status}
                    </Chip>
                    {appeal.isCorrectionRequest ? (
                      <Chip tone="info">Correction request</Chip>
                    ) : null}
                    {appeal.evidenceCount > 0 ? (
                      <Chip tone="info">
                        {appeal.evidenceCount} piece{appeal.evidenceCount === 1 ? '' : 's'} of
                        evidence
                      </Chip>
                    ) : null}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-stone-800">{appeal.reason}</p>
                  <p className="mt-1.5 text-xs text-stone-500">
                    About <code className="text-[11px]">{appeal.targetId}</code> · raised{' '}
                    <When iso={appeal.createdAt} />
                    {appeal.resolvedAt ? (
                      <>
                        {' '}
                        · answered <When iso={appeal.resolvedAt} />
                      </>
                    ) : null}
                  </p>

                  {appeal.explanation ? (
                    <p className="mt-3 rounded-xl bg-stone-50 px-3.5 py-2.5 text-sm text-stone-700">
                      <span className="font-bold text-stone-900">Answer given: </span>
                      {appeal.explanation}
                    </p>
                  ) : null}
                </div>

                {open ? (
                  <form
                    action={decideAppeal}
                    className="space-y-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
                  >
                    <input type="hidden" name="appealId" value={appeal.appealId} />

                    <div className="flex flex-wrap items-end gap-3">
                      <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Decision
                        <select
                          name="decision"
                          required
                          defaultValue=""
                          className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        >
                          <option value="" disabled>
                            Choose…
                          </option>
                          {APPEAL_DECISIONS.map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </label>

                      <button
                        type="submit"
                        className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                      >
                        Answer this appeal
                      </button>
                    </div>

                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Explanation — shown on the member&apos;s Trust timeline; they are not notified yet
                      <textarea
                        name="explanation"
                        rows={2}
                        required
                        className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium normal-case tracking-normal text-stone-800"
                        placeholder="What was reconsidered, and what the outcome is."
                      />
                    </label>
                  </form>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
