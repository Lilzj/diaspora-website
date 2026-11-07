import { revalidatePath } from 'next/cache';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  ACTION_BLURBS,
  MODERATION_ACTIONS,
  decide,
  moderationQueue,
  type ModerationQueueItem,
} from '@/lib/admin/moderation';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Reports' };

/**
 * What members have reported, and the decision that answers it.
 *
 * <p>
 * Grouped by the content reported, because five reports about one post are one
 * decision. Each card shows who wrote it, what every reporter said, and — where
 * the platform has one — the automated review, which is evidence for a person
 * rather than a verdict on its own.
 * </p>
 */
export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ contentType?: string; reason?: string; cursor?: string; error?: string }>;
}) {
  const { contentType, reason, cursor, error } = await searchParams;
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

  const canDecide = holds(session.permissions, 'communityModerate');
  const result = await moderationQueue({ contentType, reason, cursor });

  async function decideAction(formData: FormData): Promise<void> {
    'use server';

    const reason = String(formData.get('reason') ?? '').trim();

    // A decision on somebody's content needs a reason (7 Nov 2026). The backend refuses one without.
    if (!reason) {
      const { redirect } = await import('next/navigation');
      redirect(`/admin/reports?error=${encodeURIComponent('A decision needs a reason. It is kept with the decision.')}`);
    }

    const outcome = await decide({
      contentType: String(formData.get('contentType') ?? ''),
      contentId: String(formData.get('contentId') ?? ''),
      action: String(formData.get('action') ?? ''),
      reason,
      reportId: String(formData.get('reportId') ?? '') || undefined,
    });

    revalidatePath('/admin/reports');

    if (!outcome.ok) {
      const { redirect } = await import('next/navigation');
      redirect(`/admin/reports?error=${encodeURIComponent(outcome.message)}`);
    }
  }

  return (
    <>
      <PageHeader
        title="Reports"
        lead="Open reports from the community, grouped by what they are about. A decision is recorded against your account and cannot be edited afterwards."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {!canDecide ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You can read this queue but not decide on it — that needs
          <code className="mx-1 text-xs">community:moderate</code>.
        </p>
      ) : null}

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
            <ReportCard
              key={`${item.contentType}:${item.contentId}`}
              item={item}
              canDecide={canDecide}
              action={decideAction}
            />
          ))}
        </div>
      )}
    </>
  );
}

function ReportCard({
  item,
  canDecide,
  action,
}: {
  item: ModerationQueueItem;
  canDecide: boolean;
  action: (formData: FormData) => Promise<void>;
}) {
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

      {canDecide ? (
        <form
          action={action}
          className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
        >
          <input type="hidden" name="contentType" value={item.contentType} />
          <input type="hidden" name="contentId" value={item.contentId} />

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
              {MODERATION_ACTIONS.map((value) => (
                <option key={value} value={value} title={ACTION_BLURBS[value]}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="min-w-[16rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
            Reason
            <input
              name="reason"
              required
              placeholder="Why — required, and recorded with the decision"
              className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
          >
            Record
          </button>
        </form>
      ) : null}
    </Card>
  );
}
