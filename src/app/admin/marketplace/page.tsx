import { CaseLink } from '@/components/admin/CaseLink';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { MARKETPLACE_STATUSES, marketplaceReports } from '@/lib/admin/listings';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Marketplace' };

/**
 * Reports about things members are selling.
 *
 * <p>
 * <b>A view since 7 Nov 2026.</b> Closing a report and flagging, hiding,
 * suspending or restoring a listing were this module's own routes and are gone.
 * A listing is decided on its Trust case, which carries the decision out and
 * closes every open report on it — a moderator looks at a listing, not at a
 * report, and the page says so because one who does not know will work the
 * same listing five times.
 * </p>
 */
export default async function MarketplaceModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const active = MARKETPLACE_STATUSES.includes(status as (typeof MARKETPLACE_STATUSES)[number])
    ? (status as string)
    : 'Open';

  const { session, permitted } = await requirePermission('marketplaceModerate', '/admin/marketplace');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Marketplace" />
        <Failure status={403} message="Your account does not hold marketplace:moderate." />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = await marketplaceReports(active);
  const from = `/admin/marketplace?status=${active}`;

  return (
    <>
      <PageHeader
        title="Marketplace"
        lead="Reports about listings. Each listing is decided on its Trust case, and the decision closes every open report on it."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {MARKETPLACE_STATUSES.map((entry) => (
          <a
            key={entry}
            href={`/admin/marketplace?status=${entry}`}
            className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
              active === entry
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            {entry}
          </a>
        ))}
      </div>

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title={`Nothing ${active.toLowerCase()}`}
          detail="No report about a marketplace listing sits at this status."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((report) => (
            <Card key={report.reportId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={report.status === 'Open' ? 'warn' : 'neutral'}>{report.status}</Chip>
                  <Chip tone="bad">{report.reason}</Chip>
                  {report.totalReportsOnListing > 1 ? (
                    <Chip tone="bad">
                      {report.totalReportsOnListing} reports on this listing — one decision closes
                      them all
                    </Chip>
                  ) : null}
                </div>
                <p className="mt-2 text-base font-bold text-stone-900">{report.listingTitle}</p>
                <p className="mt-0.5 text-xs text-stone-500">
                  Sold by {report.sellerName} · reported <When iso={report.createdAt} />
                </p>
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
                  contentType="marketplace-listing"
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
