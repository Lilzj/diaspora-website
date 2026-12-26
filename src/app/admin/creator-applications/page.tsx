import Link from 'next/link';

import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { CREATOR_QUEUE_LIMIT, creatorApplications } from '@/lib/admin/creator-applications';
import { WAITING_STATES, waitingState } from '@/lib/admin/creator-decisions';
import { requirePermission } from '@/lib/admin/guard';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Creator applications' };

/** What just happened, for the decisions that take an application off this list. */
const NOTICES: Record<string, string> = {
  'more-information':
    'Sent back to the creator with what you need. It comes back to this list when they answer.',
  approve: 'Approved. The creator is told, and is verified for a year.',
  reject: 'Refused. The creator is told, with your reason. They can appeal once, to somebody else.',
  'reject-final': 'Refused. The creator is told, with your reason. They cannot appeal again.',
  suspend: 'Suspended. The creator is told, with your reason.',
};

/**
 * Creators waiting to hear whether they are verified.
 *
 * <p>
 * A list to choose from and not a stack of forms. What is decided here about a
 * person is hard to take back, so each application is read and decided on a page of
 * its own.
 * </p>
 */
export default async function CreatorApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; done?: string }>;
}) {
  const { state: asked, done } = await searchParams;
  const { permitted } = await requirePermission(
    'reviewCreatorApplications',
    '/admin/creator-applications'
  );

  if (!permitted) {
    return (
      <>
        <PageHeader title="Creator applications" />
        <Failure status={403} message="Your account does not hold creator:verification:review." />
      </>
    );
  }

  const only = waitingState(asked);
  const result = await creatorApplications(only?.value);

  return (
    <>
      <PageHeader
        title="Creator applications"
        lead="Creators who ask to be verified, and creators who appeal against a refusal. Whoever has waited longest comes first. Nobody decides their own application, or an appeal against their own refusal."
      />

      {done && NOTICES[done] ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700"
        >
          {NOTICES[done]}
        </p>
      ) : null}

      <form className="mb-4 flex flex-wrap items-end gap-3" action="/admin/creator-applications">
        <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
          State
          <select
            name="state"
            defaultValue={only?.value ?? ''}
            className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
          >
            <option value="">Any</option>
            {WAITING_STATES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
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
      ) : result.data.length === 0 ? (
        <Empty
          title="Nobody is waiting"
          detail={
            only
              ? `No application is ${only.label.toLowerCase()} right now.`
              : 'Every application has been answered, or is with the creator.'
          }
        />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>Waiting since</Th>
                <Th>Creator</Th>
                <Th>State</Th>
                <Th>Requirements</Th>
                <Th>Evidence</Th>
                <Th>{''}</Th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((application) => {
                const { creator, requirements } = application;
                const met = requirements.filter((requirement) => requirement.isMet).length;

                return (
                  <tr key={application.applicationId} className="hover:bg-stone-50">
                    <Td className="whitespace-nowrap">
                      <When iso={application.waitingSince} />
                    </Td>
                    <Td>
                      <span className="font-semibold text-stone-900">{creator.displayName}</span>
                      {creator.countryCode ? (
                        <span className="ml-1.5 text-stone-500">{creator.countryCode}</span>
                      ) : null}
                    </Td>
                    <Td className="whitespace-nowrap">
                      <Chip tone={application.state === 'AppealPending' ? 'warn' : 'info'}>
                        {waitingState(application.state)?.label ?? application.state}
                      </Chip>
                    </Td>
                    <Td className="whitespace-nowrap">
                      {met === requirements.length ? (
                        'All met'
                      ) : (
                        <Chip tone="bad">
                          {met} of {requirements.length} met
                        </Chip>
                      )}
                    </Td>
                    <Td className="tabular-nums">{application.evidence.length}</Td>
                    <Td className="whitespace-nowrap text-right">
                      {application.canDecide ? null : (
                        <span className="mr-2 text-xs text-stone-500">Not yours to decide</span>
                      )}
                      <Link
                        href={`/admin/creator-applications/${application.applicationId}${only ? `?state=${only.value}` : ''}`}
                        className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                          application.canDecide
                            ? 'border-stone-900 bg-stone-900 text-white hover:bg-stone-800'
                            : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        {application.canDecide ? 'Review' : 'Open'}
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        </Card>
      )}

      {result.ok && result.data.length >= CREATOR_QUEUE_LIMIT ? (
        <p className="mt-4 text-sm text-stone-600">
          These are the {CREATOR_QUEUE_LIMIT} that have waited longest. More may be waiting behind
          them.
        </p>
      ) : null}
    </>
  );
}
