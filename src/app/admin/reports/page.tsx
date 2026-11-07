import { CaseLink } from '@/components/admin/CaseLink';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { communityCaseType } from '@/lib/admin/moderation-reasons';
import { moderationQueue, type ModerationQueueItem } from '@/lib/admin/moderation';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Reports' };

/**
 * What members have reported in the community.
 *
 * <p>
 * Grouped by the content reported, because five reports about one post are one
 * decision. Each card shows who wrote it, what every reporter said, and — where
 * the platform has one — the automated review, which is evidence for a person
 * rather than a verdict on its own.
 * </p>
 *
 * <p>
 * <b>The decision is not made here since 7 Nov 2026.</b> The community's own
 * decision route let staff act on any module's content with the reason optional
 * and no notice or appeal, and it is gone. Every report here reaches the
 * content's Trust case, and each card leads to it.
 * </p>
 */
export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ contentType?: string; reason?: string; cursor?: string }>;
}) {
  const { contentType, reason, cursor } = await searchParams;
  const { session, permitted } = await requirePermission('communityModerationRead', '/admin/reports');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Reports" />
        <Failure
          status={403}
          message="Your account does not hold community:moderation:read, so this queue is not yours to work."
        />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = await moderationQueue({ contentType, reason, cursor });

  return (
    <>
      <PageHeader
        title="Reports"
        lead="Open reports from the community, grouped by what they are about. Each is decided on the content's Trust case."
      />

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty
          title="No open reports"
          detail="Nothing in the community is waiting on a moderator."
        />
      ) : (
        <div className="space-y-4">
          {result.data.map((item) => (
            <ReportCard key={`${item.contentType}:${item.contentId}`} item={item} canCase={canCase} />
          ))}
        </div>
      )}
    </>
  );
}

function ReportCard({ item, canCase }: { item: ModerationQueueItem; canCase: boolean }) {
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="neutral">{item.contentType}</Chip>
            <Chip tone={item.reportCount > 2 ? 'bad' : 'warn'}>
              {item.reportCount} report{item.reportCount === 1 ? '' : 's'}
            </Chip>
            {item.status ? <Chip tone="info">{item.status}</Chip> : null}
          </div>
          <p className="mt-2 text-sm font-bold text-stone-900">{item.title || 'Untitled'}</p>
          <p className="mt-0.5 text-xs text-stone-500">
            by {item.authorName ?? item.authorId}
            {item.authorLevel ? ` · ${item.authorLevel}` : ''} · posted{' '}
            <When iso={item.createdAt} />
          </p>
        </div>

        {item.aiReview?.verdict ? (
          <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-600">
            <span className="font-bold uppercase tracking-wider text-stone-500">
              Automated review
            </span>
            <span className="mt-0.5 block font-semibold text-stone-800">
              {item.aiReview.verdict}
              {typeof item.aiReview.score === 'number' ? ` · ${item.aiReview.score}` : ''}
            </span>
            <span className="mt-0.5 block">Evidence, not a decision.</span>
          </div>
        ) : null}
      </div>

      <div className="px-5 py-4">
        <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
          What was reported
        </h3>
        <ul className="mt-2 space-y-1.5">
          {item.reports.map((report) => (
            <li key={report.reportId} className="text-sm text-stone-700">
              <span className="font-semibold text-stone-900">{report.reason}</span>
              {report.details ? <span className="text-stone-600"> — {report.details}</span> : null}
            </li>
          ))}
        </ul>
      </div>

      <CaseLink
        contentType={communityCaseType(item.contentType)}
        contentId={item.contentId}
        from="/admin/reports"
        canModerate={canCase}
      />
    </Card>
  );
}
