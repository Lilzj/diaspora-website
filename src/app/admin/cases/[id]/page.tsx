import Link from 'next/link';

import { CaseControls, CaseNotice } from '@/components/admin/CaseControls';
import { Card, Chip, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  SECOND_REVIEW_NAMES,
  contentTypeLabel,
  outcomeName,
  reasonName,
} from '@/lib/admin/moderation-reasons';
import { moderationCase, type CaseDecision } from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Case' };

/** A page inside the console to go back to, or nothing. */
function consolePath(value: string | undefined): string | null {
  return value && value.startsWith('/admin/') && !value.startsWith('//') ? value : null;
}

/**
 * One Trust case: what was reported, what was decided, and what can be done now.
 *
 * <p>
 * Reporters are never shown — the platform does not send them, and a moderator
 * who could see who reported a landlord is a moderator who could tell them. What
 * is shown is every report's reason and words, and every decision on the case,
 * with the note the owner was given.
 * </p>
 */
export default async function CasePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; error?: string; done?: string }>;
}) {
  const { id } = await params;
  const { from, error, done } = await searchParams;
  const { session, permitted } = await requirePermission('trustModerate', `/admin/cases/${id}`);

  if (!permitted) {
    return (
      <>
        <PageHeader title="Case" />
        <Failure status={403} message="Your account does not hold trust:moderate." />
      </>
    );
  }

  const back = consolePath(from);
  const result = await moderationCase(id);

  const returnTo = `/admin/cases/${encodeURIComponent(id)}${back ? `?from=${encodeURIComponent(back)}` : ''}`;

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Case" />
        <CaseNotice error={error} />
        <Failure
          message={result.status === 404 ? 'There is no case with that identifier.' : result.message}
          status={result.status}
        />
      </>
    );
  }

  const item = result.data;
  const closed = item.status === 'Resolved';

  return (
    <>
      <PageHeader
        title={item.title ?? `Untitled ${contentTypeLabel(item.targetType).toLowerCase()}`}
        lead={`A Trust case about a ${contentTypeLabel(item.targetType).toLowerCase()}.`}
      >
        <Link
          href={back ?? '/admin/triage'}
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
        >
          {back ? 'Back' : 'Triage'}
        </Link>
      </PageHeader>

      <CaseNotice error={error} done={done} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="border-b border-stone-100 px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone={item.priority === 'Urgent' ? 'bad' : item.priority === 'High' ? 'warn' : 'neutral'}>
                  {item.priority}
                </Chip>
                <Chip tone="neutral">{contentTypeLabel(item.targetType)}</Chip>
                <Chip tone={closed ? 'neutral' : 'info'}>{item.status}</Chip>
                {item.currentOutcome ? (
                  <Chip tone={item.currentOutcome === 'Remove' || item.currentOutcome === 'HidePendingReview' ? 'bad' : 'good'}>
                    {outcomeName(item.currentOutcome)}
                  </Chip>
                ) : null}
                {item.secondReview !== 'None' ? (
                  <Chip tone="warn">{SECOND_REVIEW_NAMES[item.secondReview] ?? item.secondReview}</Chip>
                ) : null}
                {item.staffInitiated ? <Chip tone="info">Opened by staff</Chip> : null}
                {item.hiddenAutomatically ? <Chip tone="bad">Hidden automatically</Chip> : null}
                {item.reviewRequestedAt ? <Chip tone="warn">Owner asked for a review</Chip> : null}
                {item.isOverdue ? <Chip tone="bad">Overdue</Chip> : null}
              </div>
            </div>

            <dl className="divide-y divide-stone-100">
              {[
                ['Content', <code key="c" className="text-[11px]">{item.contentId}</code>],
                ['Owner', <code key="o" className="text-[11px]">{item.authorId}</code>],
                [
                  'Reason',
                  item.reasonCode
                    ? `${reasonName(item.reasonCode)}${item.reasonLabel ? ` — the owner reads “${item.reasonLabel}”` : ''}`
                    : '—',
                ],
                ['Opened', <When key="op" iso={item.createdAt} />],
                ...(item.dueAt ? [['Due', <When key="d" iso={item.dueAt} />]] : []),
                ...(item.secondReviewDueAt
                  ? [['Second review due', <When key="s" iso={item.secondReviewDueAt} />]]
                  : []),
                ...(item.appealDeadline
                  ? [['Appeal window ends', <When key="a" iso={item.appealDeadline} />]]
                  : []),
              ].map(([label, value]) => (
                <div key={String(label)} className="flex gap-4 px-5 py-2.5 text-sm">
                  <dt className="w-40 shrink-0 font-semibold text-stone-500">{label}</dt>
                  <dd className="min-w-0 text-stone-800">{value}</dd>
                </div>
              ))}
            </dl>

            {item.openingNote ? (
              <div className="border-t border-stone-100 px-5 py-4">
                <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                  Why a member of staff opened it
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-800">{item.openingNote}</p>
              </div>
            ) : null}

            {item.aiReview ? (
              <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-700">
                <span className="font-bold">Automated pre-screen:</span> {item.aiReview.status}
                {item.aiReview.flags.length ? ` — ${item.aiReview.flags.join(', ')}` : ''}.{' '}
                <span className="text-stone-500">Evidence for a person to weigh, not a decision.</span>
              </p>
            ) : null}
          </Card>

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">
                Reports ({item.reports.length}) — what was said, never who said it
              </h2>
            </div>
            {item.reports.length === 0 ? (
              <p className="px-5 py-5 text-sm text-stone-500">
                {item.staffInitiated ? 'None — staff opened this case.' : 'None on this case.'}
              </p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {item.reports.map((report, index) => (
                  <li key={`${report.filedAt}-${index}`} className="px-5 py-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-900">{report.moduleReason}</span>
                      <Chip tone="neutral">{reasonName(report.reasonCode)}</Chip>
                      <span className="text-xs text-stone-500">
                        {report.module} · <When iso={report.filedAt} />
                      </span>
                    </div>
                    {report.detail ? (
                      <p className="mt-1 leading-relaxed text-stone-700">{report.detail}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">What can be done now</h2>
            </div>
            <CaseControls item={item} userId={session.userId} returnTo={returnTo} />
            {closed ? (
              <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
                Something new about this content?{' '}
                <Link
                  href={`/admin/cases?${new URLSearchParams({
                    type: item.targetType ?? '',
                    id: item.contentId,
                    ...(back ? { from: back } : {}),
                  })}`}
                  className="font-bold text-amber-700 underline-offset-2 hover:underline"
                >
                  Open a new case
                </Link>
              </p>
            ) : null}
          </Card>

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">Decisions on this case</h2>
            </div>
            {item.decisions.length === 0 ? (
              <p className="px-5 py-5 text-sm text-stone-500">Nobody has decided anything yet.</p>
            ) : (
              <ol className="divide-y divide-stone-100">
                {item.decisions.map((decision) => (
                  <DecisionRow key={decision.actionId} decision={decision} userId={session.userId} />
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

const KIND_NAMES: Record<string, string> = {
  Decision: 'Decided',
  Proposal: 'Proposed',
  Confirmation: 'Confirmed',
  Overruled: 'Overruled',
  System: 'The platform acted',
};

function DecisionRow({ decision, userId }: { decision: CaseDecision; userId: string }) {
  const who =
    decision.moderatorId === null
      ? 'The platform'
      : decision.moderatorId === userId
        ? 'You'
        : 'Another member of staff';

  return (
    <li className="px-5 py-3 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-stone-900">
          {decision.kind ? (KIND_NAMES[decision.kind] ?? decision.kind) : decision.actionType}
          {decision.outcome ? `: ${outcomeName(decision.outcome).toLowerCase()}` : ''}
        </span>
        {decision.reasonCode ? <Chip tone="neutral">{reasonName(decision.reasonCode)}</Chip> : null}
      </div>
      <p className="mt-0.5 text-xs text-stone-500">
        {who}
        {decision.moderatorId && decision.moderatorId !== userId ? (
          <>
            {' '}
            (<code className="text-[10px]">{decision.moderatorId}</code>)
          </>
        ) : null}{' '}
        · <When iso={decision.createdAt} />
      </p>
      {decision.reason ? (
        <p className="mt-1 border-l-2 border-stone-200 pl-3 leading-relaxed text-stone-700">
          {decision.reason}
        </p>
      ) : null}
    </li>
  );
}
