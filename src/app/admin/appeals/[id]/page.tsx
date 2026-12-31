import Link from 'next/link';

import { AppealForm } from '@/components/admin/AppealForm';
import { MediaPreview } from '@/components/admin/MediaPreview';
import { Card, Chip, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  appealDetail,
  appealTypeLabel,
  isAnsweredAppeal,
  isOpenAppeal,
  platformLink,
  type AppealReview,
} from '@/lib/admin/trust';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Appeal' };

/**
 * One appeal: what the member wrote and sent, what was said about it before, and
 * the answer.
 *
 * <p>
 * <b>Opening this page leaves a trace.</b> The platform records that this member
 * of staff read the appeal, and makes links to its files that last ten minutes. So
 * the queue only counts the files, and this page is what opens them.
 * </p>
 */
export default async function AppealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, permitted } = await requirePermission('reviewAppeal', `/admin/appeals/${id}`);

  if (!permitted) {
    return (
      <>
        <PageHeader title="Appeal" />
        <Failure status={403} message="Your account does not hold trust:appeal:review." />
      </>
    );
  }

  const result = await appealDetail(id);

  const backToQueue = (
    <Link
      href="/admin/appeals"
      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
    >
      Back to the queue
    </Link>
  );

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Appeal">{backToQueue}</PageHeader>
        <Failure message={result.message} status={result.status} />
      </>
    );
  }

  const { appeal, reviews, evidenceUrls } = result.data;
  const open = isOpenAppeal(appeal);

  // The answer is the last step of the history, and has a place of its own on this page.
  const answer = isAnsweredAppeal(appeal) ? reviews.at(-1) : undefined;
  const earlier = answer ? reviews.slice(0, -1) : reviews;

  const aboutCheck = appeal.type === 'Verification';
  const missing = missingFiles(appeal.evidenceCount, evidenceUrls?.length, open);

  return (
    <>
      <PageHeader
        title={`Appeal: ${appealTypeLabel(appeal.type).toLowerCase()}`}
        lead={
          open
            ? 'A member asks for a decision to be looked at again. Read what they wrote and look at what they sent before you answer.'
            : 'A member asked for a decision to be looked at again.'
        }
      >
        {backToQueue}
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">What the member wrote</h2>
              <span className="flex flex-wrap items-center gap-2">
                {appeal.isCorrectionRequest ? <Chip tone="info">Correction request</Chip> : null}
                <Chip tone={appeal.status === 'Escalated' ? 'bad' : open ? 'warn' : 'good'}>
                  {appeal.status}
                </Chip>
              </span>
            </div>
            <p className="whitespace-pre-line px-5 py-4 text-sm leading-relaxed text-stone-800">
              {appeal.reason}
            </p>
            <dl className="divide-y divide-stone-100 border-t border-stone-100">
              {[
                ['Raised', <When key="r" iso={appeal.createdAt} />],
                [
                  'About',
                  aboutCheck && holds(session.permissions, 'reviewVerification') ? (
                    <span key="a">
                      <Link
                        href={`/admin/verifications/${encodeURIComponent(appeal.targetId)}?appeal=${appeal.appealId}`}
                        prefetch={false}
                        className="font-bold text-amber-700 underline-offset-2 hover:underline"
                      >
                        Open the check
                      </Link>{' '}
                      to see its documents and the reason the member was given.
                    </span>
                  ) : (
                    <code key="a" className="break-all text-[11px]">
                      {appeal.targetId}
                    </code>
                  ),
                ],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex gap-4 px-5 py-2.5 text-sm">
                  <dt className="w-24 shrink-0 font-semibold text-stone-500">{label}</dt>
                  <dd className="min-w-0 text-stone-800">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {earlier.length > 0 ? (
            <Card>
              <div className="border-b border-stone-100 px-5 py-3">
                <h2 className="text-sm font-bold text-stone-900">Earlier reviews</h2>
              </div>
              <ol className="divide-y divide-stone-100">
                {earlier.map((step) => (
                  <li key={step.reviewId} className="px-5 py-3.5 text-sm">
                    <ReviewStep step={step} userId={session.userId} />
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">
                Files the member sent ({appeal.evidenceCount})
              </h2>
            </div>
            <div className="space-y-4 px-5 py-4">
              {appeal.evidenceCount === 0 ? (
                <p className="text-sm text-stone-500">There is no file with this appeal.</p>
              ) : null}

              {missing ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800">
                  {missing}
                </p>
              ) : null}

              {evidenceUrls && evidenceUrls.length > 0 ? (
                <>
                  <ul className="grid grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] gap-4">
                    {evidenceUrls.map((url, index) => (
                      <li key={url}>
                        <MediaPreview url={platformLink(url)} label={`Photo ${index + 1}`} />
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-stone-500">
                    Links expire after ten minutes; reload the page to see them again.
                  </p>
                </>
              ) : null}
            </div>
          </Card>
        </div>

        {/* In view while the photos beside it are scrolled through. */}
        <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">
                {open ? 'Your answer' : 'The answer'}
              </h2>
            </div>

            {open ? (
              <>
                <AppealForm appealId={appeal.appealId} />
                <div className="space-y-2 border-t border-stone-100 px-5 py-4 text-xs leading-relaxed text-stone-500">
                  {aboutCheck ? (
                    <p>Approving this appeal approves the check, with all that it gives the member.</p>
                  ) : null}
                  <p>
                    Whoever made the decision cannot approve or reject the appeal against it. They
                    can only escalate it.
                  </p>
                </div>
              </>
            ) : answer ? (
              <div className="px-5 py-4 text-sm">
                <ReviewStep step={answer} userId={session.userId} />
              </div>
            ) : (
              <p className="px-5 py-4 text-sm text-stone-600">
                {appeal.explanation} <When iso={appeal.resolvedAt} />
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

/** One step: who took it, when, and the words they wrote. */
function ReviewStep({ step, userId }: { step: AppealReview; userId: string }) {
  return (
    <>
      <p className="font-semibold text-stone-900">{step.toStatus}</p>
      <p className="mt-0.5 text-xs text-stone-500">
        {step.reviewerId === userId ? 'You' : 'Another member of staff'}
        {step.reviewerId && step.reviewerId !== userId ? (
          <>
            {' '}
            (<code className="text-[10px]">{step.reviewerId}</code>)
          </>
        ) : null}{' '}
        · <When iso={step.reviewedAt} />
      </p>
      {step.notes ? (
        <p className="mt-1.5 whitespace-pre-line border-l-2 border-stone-200 pl-3 leading-relaxed text-stone-700">
          {step.notes}
        </p>
      ) : null}
    </>
  );
}

/**
 * What to say when there are fewer links than files, or nothing when each file has
 * its link.
 *
 * <p>
 * The platform keeps a file while the appeal is open and for 30 days after it is
 * closed (its trust.evidence policy, which the app states too). An attachment can
 * also be no more than the name of a file, and that has never had a link.
 * </p>
 */
function missingFiles(sent: number, links: number | undefined, open: boolean): string | null {
  if (sent === 0) return null;

  if (links === undefined) {
    return `${sent === 1 ? 'The file' : `The ${sent} files`} cannot be opened yet. The platform has to be updated before it shows them to staff.`;
  }

  if (links >= sent) return null;

  const missing = sent - links;
  const lead =
    sent === 1
      ? 'The file cannot be opened.'
      : links === 0
        ? `None of the ${sent} files can be opened.`
        : `${missing} of the ${sent} files cannot be opened.`;

  if (!open) {
    return `${lead} The platform deletes files 30 days after an appeal is closed. It can never open an attachment that was only the name of a file.`;
  }

  return missing === 1
    ? `${lead} Only its name reached the platform, or it is gone.`
    : `${lead} Only their names reached the platform, or they are gone.`;
}
