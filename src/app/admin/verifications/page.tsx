import { revalidatePath } from 'next/cache';
import Link from 'next/link';

import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { checkLabel, VERIFICATION_TYPES } from '@/lib/admin/check-words';
import {
  assignVerification,
  VERIFICATION_STATUSES,
  verificationQueue,
} from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Verification' };

/**
 * The verification review queue.
 *
 * <p>
 * The queue the platform has always had and nobody could reach: submissions wait
 * behind <code>trust:verification:review</code>, which no screen asked for until
 * this one. A member who submits documents is waiting on a person, and until now
 * there was no page for that person to sit at.
 * </p>
 */
export default async function VerificationQueuePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    status?: string;
    overdue?: string;
    page?: string;
    error?: string;
  }>;
}) {
  const { type, status, overdue, page, error } = await searchParams;
  const { session, permitted } = await requirePermission('reviewVerification', '/admin/verifications');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Verification" />
        <Failure
          status={403}
          message="Your account does not hold trust:verification:review, so this queue is not yours to work."
        />
      </>
    );
  }

  const result = await verificationQueue({
    type,
    status,
    overdueOnly: overdue === 'true',
    page: Number(page ?? '1') || 1,
  });

  async function takeAction(formData: FormData) {
    'use server';

    const id = String(formData.get('verificationId') ?? '');
    const release = String(formData.get('release') ?? '') === 'true';

    if (!id) return;

    const outcome = await assignVerification(id, release);

    // The result used to be discarded. Somebody else taking the same submission
    // a second earlier answers with a refusal, and a page that revalidated
    // regardless re-rendered as though the claim had worked — so two moderators
    // would each believe they held it, which is the one thing claiming is for.
    if (!outcome.ok) {
      const { redirect } = await import('next/navigation');
      redirect(`/admin/verifications?error=${encodeURIComponent(outcome.message)}`);
    }

    revalidatePath('/admin/verifications');
  }

  return (
    <>
      <PageHeader
        title="Verification"
        lead="Every verification the platform asks a person to judge — diaspora eligibility, identity documents, proof of address, country residency, homes and items for sale, the names on landlords' and sellers' pages, and the rest. Taking one tells the team you have it. Answered means that the member has sent what a reviewer asked for."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      <form className="mb-4 flex flex-wrap items-end gap-3" action="/admin/verifications">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Type
          <select
            name="type"
            defaultValue={type ?? ''}
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="">Any</option>
            {VERIFICATION_TYPES.map((entry) => (
              <option key={entry.value} value={entry.value} title={entry.blurb}>
                {entry.label}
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
            {VERIFICATION_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 pb-1.5 text-sm font-semibold text-stone-700">
          <input
            type="checkbox"
            name="overdue"
            value="true"
            defaultChecked={overdue === 'true'}
            className="h-4 w-4 rounded border-stone-300"
          />
          Past its due date only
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
        <Empty
          title="Nothing is waiting"
          detail="No submission matches these filters. An empty queue is the queue working."
        />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>Submitted</Th>
                <Th>Type</Th>
                <Th>Status</Th>
                <Th>Submitter</Th>
                <Th>Documents</Th>
                <Th>Due</Th>
                <Th>Reviewer</Th>
                <Th>{''}</Th>
              </tr>
            </thead>
            <tbody>
              {result.data.items.map((item) => {
                const mine = item.assignedReviewerId === session.userId;

                return (
                  <tr key={item.verificationId} className="hover:bg-stone-50">
                    <Td>
                      <When iso={item.submittedAt} />
                    </Td>
                    <Td>
                      <span className="font-semibold text-stone-900">{checkLabel(item.type)}</span>
                      {item.targetCountry ? (
                        <span className="ml-1.5 text-stone-500">{item.targetCountry}</span>
                      ) : null}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip tone={item.status === 'NeedMoreInfo' ? 'warn' : 'info'}>
                          {item.status}
                        </Chip>
                        {item.answeredAt && item.status !== 'NeedMoreInfo' ? (
                          <Chip tone="good">
                            Answered&nbsp;
                            <When iso={item.answeredAt} />
                          </Chip>
                        ) : null}
                      </div>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-1.5">
                        {item.submitterTier ? <Chip tone="neutral">{item.submitterTier}</Chip> : null}
                        {item.submitterViolationCount > 0 ? (
                          <Chip tone="bad">
                            {item.submitterViolationCount} violation
                            {item.submitterViolationCount === 1 ? '' : 's'}
                          </Chip>
                        ) : null}
                      </div>
                    </Td>
                    <Td className="tabular-nums">{item.documentCount}</Td>
                    <Td>
                      {item.status === 'NeedMoreInfo' ? (
                        <span className="text-stone-500">Waiting for the member</span>
                      ) : item.isOverdue ? (
                        <Chip tone="bad">Overdue</Chip>
                      ) : (
                        <When iso={item.reviewDueAt} />
                      )}
                    </Td>
                    <Td>
                      {item.assignedReviewerId ? (
                        <Chip tone={mine ? 'good' : 'neutral'}>{mine ? 'You' : 'Taken'}</Chip>
                      ) : (
                        <span className="text-stone-400">Unassigned</span>
                      )}
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!item.assignedReviewerId || mine ? (
                          <form action={takeAction}>
                            <input
                              type="hidden"
                              name="verificationId"
                              value={item.verificationId}
                            />
                            <input type="hidden" name="release" value={mine ? 'true' : 'false'} />
                            <button
                              type="submit"
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                            >
                              {mine ? 'Release' : 'Take'}
                            </button>
                          </form>
                        ) : null}
                        <Link
                          href={`/admin/verifications/${item.verificationId}`}
                          className="rounded-lg bg-stone-900 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-stone-800"
                        >
                          Review
                        </Link>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        </Card>
      )}

      {result.ok && result.data.totalPages > 1 ? (
        <p className="mt-4 text-sm text-stone-600">
          Page {result.data.page} of {result.data.totalPages} · {result.data.totalCount} waiting
        </p>
      ) : null}
    </>
  );
}
