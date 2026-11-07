import { CaseLink } from '@/components/admin/CaseLink';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { housingReports } from '@/lib/admin/listings';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Homes' };

/**
 * Reports about homes.
 *
 * <p>
 * The queue that most often contains a scam, which is why the platform sorts
 * those to the front. <b>It is a view since 7 Nov 2026:</b> resolving a report
 * and hiding, suspending, clearing or archiving a listing were this module's own
 * routes and are gone. A listing is decided on its Trust case, which carries the
 * decision out and closes these reports.
 * </p>
 *
 * <p>
 * The landlord's upheld-report count is shown on every card. One report is an
 * incident; the fourth about the same landlord is a pattern, and a moderator
 * deciding a single card in isolation cannot see the difference.
 * </p>
 */
export default async function HousingModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ all?: string }>;
}) {
  const { all } = await searchParams;
  const openOnly = all !== '1';
  const { session, permitted } = await requirePermission('housingModerate', '/admin/housing');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Homes" />
        <Failure status={403} message="Your account does not hold housing:moderate." />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = await housingReports({ openOnly });
  const from = openOnly ? '/admin/housing' : '/admin/housing?all=1';

  return (
    <>
      <PageHeader
        title="Homes"
        lead="Reports about rental listings, scams first. Each listing is decided on its Trust case, which closes these reports."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/admin/housing"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            openOnly
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Open
        </a>
        <a
          href="/admin/housing?all=1"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            openOnly
              ? 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              : 'border-stone-900 bg-stone-900 text-white'
          }`}
        >
          Everything, decided or not
        </a>
      </div>

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty
          title={openOnly ? 'No open reports' : 'No reports at all'}
          detail="Nothing has been reported about a home listing."
        />
      ) : (
        <div className="space-y-4">
          {result.data.map((report) => (
            <Card key={report.id}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone={report.status === 'Open' ? 'warn' : 'neutral'}>{report.status}</Chip>
                    <Chip tone="bad">{report.reason}</Chip>
                    {report.landlordUpheldReports > 0 ? (
                      <Chip tone="bad">
                        {report.landlordUpheldReports} upheld against this landlord
                      </Chip>
                    ) : null}
                  </div>
                  <p className="mt-2 text-base font-bold text-stone-900">{report.listingTitle}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Let by {report.landlordName} · reported <When iso={report.createdAt} />
                  </p>
                </div>
              </div>

              {report.detail ? (
                <div className="border-b border-stone-100 px-5 py-4">
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                    What the reporter said
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-800">{report.detail}</p>
                </div>
              ) : null}

              {report.resolvedAt ? (
                <div className="px-5 py-4">
                  <p className="text-sm text-stone-700">
                    Closed <When iso={report.resolvedAt} />
                    {report.resolution ? `: ${report.resolution}` : '.'}
                  </p>
                </div>
              ) : (
                <CaseLink
                  contentType="housing-listing"
                  contentId={report.listingId}
                  from={from}
                  canModerate={canCase}
                />
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
