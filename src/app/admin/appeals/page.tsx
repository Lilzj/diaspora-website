import Link from 'next/link';

import { AppealForm } from '@/components/admin/AppealForm';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  APPEAL_STATUSES,
  APPEAL_TYPES,
  appealQueue,
  appealTypeLabel,
  isAnsweredAppeal,
  isOpenAppeal,
} from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Appeals' };

const NOTICES: Record<string, string> = {
  answered: 'Answer recorded. The member is sent it, with your explanation.',
  escalated: 'Escalated. The appeal stays in this queue, and the member is sent nothing.',
};

/**
 * Members contesting a decision somebody here made.
 *
 * <p>
 * An appeal is the one queue where the platform is checking its own work, so the
 * explanation is mandatory: whatever is written here is what the member reads,
 * and "rejected" with nothing after it is not an answer.
 * </p>
 *
 * <p>
 * A card carries the form only when it shows all there is to read. Files, and what
 * was written when an appeal was escalated, are on the appeal's own page, so those
 * are answered there.
 * </p>
 */
export default async function AppealsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; page?: string; done?: string }>;
}) {
  const { status, type, page, done } = await searchParams;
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

  const filters = new URLSearchParams({
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
    ...(page ? { page } : {}),
  }).toString();

  return (
    <>
      <PageHeader
        title="Appeals"
        lead="Members contesting a verification, a moderation decision, a suspension, a refusal to publish, a hold on their points, or a decision about their wallet or a refund. This is the platform marking its own homework, so every answer carries an explanation, from somebody who did not make the decision."
      />

      {done && NOTICES[done] ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {NOTICES[done]}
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
            {APPEAL_TYPES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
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
            const open = isOpenAppeal(appeal);
            const escalated = appeal.status === 'Escalated';

            return (
              <Card key={appeal.appealId}>
                <div className="border-b border-stone-100 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="neutral">{appealTypeLabel(appeal.type)}</Chip>
                    <Chip tone={escalated ? 'bad' : open ? 'warn' : 'good'}>{appeal.status}</Chip>
                    {appeal.isCorrectionRequest ? (
                      <Chip tone="info">Correction request</Chip>
                    ) : null}
                    {appeal.evidenceCount > 0 ? (
                      <Chip tone="info">
                        {appeal.evidenceCount} piece{appeal.evidenceCount === 1 ? '' : 's'} of
                        evidence
                      </Chip>
                    ) : null}

                    {/* Not fetched ahead: the platform records each time an appeal is read. */}
                    <Link
                      href={`/admin/appeals/${appeal.appealId}`}
                      prefetch={false}
                      className="ml-auto rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Open
                    </Link>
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

                  {isAnsweredAppeal(appeal) ? (
                    <p className="mt-3 rounded-xl bg-stone-50 px-3.5 py-2.5 text-sm text-stone-700">
                      <span className="font-bold text-stone-900">Answer given: </span>
                      {appeal.explanation}
                    </p>
                  ) : null}
                </div>

                {!open ? null : appeal.evidenceCount > 0 || escalated ? (
                  <p className="bg-stone-50 px-5 py-4 text-sm text-stone-600">
                    {escalated ? 'It was escalated, with the reason written on it. ' : null}
                    {appeal.evidenceCount > 0 ? 'The member sent files with it. ' : null}
                    Open it to see everything, and answer it there.
                  </p>
                ) : (
                  <AppealForm appealId={appeal.appealId} filters={filters} />
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
