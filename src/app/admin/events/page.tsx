import { CaseLink } from '@/components/admin/CaseLink';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { SUBJECT_TYPES, communityLifeReports, subjectCaseType } from '@/lib/admin/events';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Events' };

/**
 * Reports about events and the organizations behind them.
 *
 * <p>
 * <b>A view since 7 Nov 2026.</b> Closing a report — upheld, dismissed, or
 * merged as a duplicate — and hiding, suspending or clearing the subject were
 * one route of this module, and it is gone. An event or an organization is
 * decided on its Trust case, which carries the decision out and closes these
 * reports.
 * </p>
 *
 * <p>
 * A Trust case can hide, propose removing, restore or leave alone; it cannot
 * merge. Four committee members posting one festival is still a duplicate rather
 * than abuse, and the Duplicate reason says so, but the listing that survives is
 * no longer named here.
 * </p>
 */
export default async function EventsModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const { subject } = await searchParams;
  const active = SUBJECT_TYPES.includes(subject as (typeof SUBJECT_TYPES)[number])
    ? (subject as string)
    : undefined;

  const { session, permitted } = await requirePermission('communityLifeModerate', '/admin/events');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Events" />
        <Failure status={403} message="Your account does not hold community-life:moderate." />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = await communityLifeReports(active);
  const from = active ? `/admin/events?subject=${active}` : '/admin/events';

  return (
    <>
      <PageHeader
        title="Events"
        lead="Reports about events and organizations, open and under review. Each is decided on its Trust case."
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

              {report.resolvedAt ? (
                <div className="px-5 py-4">
                  <p className="text-sm text-stone-700">
                    Closed <When iso={report.resolvedAt} />
                    {report.resolutionNote ? `: ${report.resolutionNote}` : '.'}
                  </p>
                </div>
              ) : (
                <CaseLink
                  contentType={subjectCaseType(report.subjectType)}
                  contentId={report.subjectId}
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
