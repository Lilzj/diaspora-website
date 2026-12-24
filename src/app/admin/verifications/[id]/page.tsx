import { revalidatePath } from 'next/cache';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { MediaPreview } from '@/components/admin/MediaPreview';
import { Card, Chip, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  REJECTION_REASONS,
  isAnswer,
  platformLink,
  rejectionLabel,
  reapplyVerificationOutcome,
  reviewVerification,
  verification,
} from '@/lib/admin/trust';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Review a verification' };

/**
 * One submission, and the decision on it.
 *
 * <p>
 * <b>Approve and Reject sit apart on purpose.</b> They are the two irreversible
 * outcomes in this console — an approval changes what a member may do on the
 * platform, a rejection is recorded against them — so neither is a variant of a
 * single "submit" button, and a rejection cannot be sent without a reason.
 * </p>
 *
 * <p>
 * The platform parses a decision it does not recognise as "needs more
 * information" rather than guessing, so a malformed request here cannot approve
 * or reject anybody.
 * </p>
 */
export default async function ReviewVerificationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; done?: string; appeal?: string }>;
}) {
  const { id } = await params;
  const { error, done, appeal } = await searchParams;
  const { session, permitted } = await requirePermission(
    'reviewVerification',
    `/admin/verifications/${id}`
  );

  if (!permitted) {
    return (
      <>
        <PageHeader title="Review a verification" />
        <Failure status={403} message="Your account does not hold trust:verification:review." />
      </>
    );
  }

  const result = await verification(id);

  /**
   * The repair, kept separate from the decision because it is not one.
   */
  async function reapply(): Promise<void> {
    'use server';

    const outcome = await reapplyVerificationOutcome(id);

    if (!outcome.ok) {
      redirect(`/admin/verifications/${id}?error=${encodeURIComponent(outcome.message)}`);
    }

    revalidatePath('/admin/verifications');
    redirect(`/admin/verifications/${id}?done=reapplied`);
  }

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const decision = String(formData.get('decision') ?? '');
    const rejectionReason = String(formData.get('rejectionReason') ?? '');
    const details = String(formData.get('details') ?? '').trim();
    const notes = String(formData.get('notes') ?? '').trim();

    const back = (message: string): never =>
      redirect(`/admin/verifications/${id}?error=${encodeURIComponent(message)}`);

    if (!decision) back('Choose a decision.');

    // The platform accepts a rejection with no reason; a member told only "no"
    // cannot act on it, so the console will not send one.
    if (decision === 'Reject' && !rejectionReason) {
      back('A rejection needs a reason — it is what the member is told.');
    }

    const outcome = await reviewVerification(id, {
      decision,
      rejectionReason: rejectionReason || undefined,
      details: details || undefined,
      notes: notes || undefined,
    });

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/verifications');
    redirect('/admin/verifications?done=1');
  }

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Review a verification" />
        <Failure message={result.message} status={result.status} />
      </>
    );
  }

  const { verification: record, documents, reviews } = result.data;
  const exchange = reviews.filter((step) => step.toStatus === 'NeedMoreInfo' || isAnswer(step));

  // What the last answer brought is new to the reviewer until somebody decides, or asks again.
  const newSince = ['Pending', 'UnderReview', 'UnderInvestigation'].includes(record.status)
    ? exchange.findLast(isAnswer)?.decidedAt
    : undefined;

  // While the check waits for the member, this is what they were asked for, and it is shown above.
  const wasGivenReason =
    record.status !== 'NeedMoreInfo' &&
    Boolean(record.rejectionReasonCode || record.rejectionReasonDetails);

  return (
    <>
      <PageHeader title={`${record.type} verification`} lead={`Submission ${record.verificationId}`}>
        <Link
          href="/admin/verifications"
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
        >
          Back to the queue
        </Link>
      </PageHeader>

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          Decision recorded.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-6">
          {exchange.length > 0 ? (
            <Card>
              <div className="border-b border-stone-100 px-5 py-3">
                <h2 className="text-sm font-bold text-stone-900">Asked and answered</h2>
              </div>
              <ol className="divide-y divide-stone-100">
                {exchange.map((step) => (
                  <li key={step.reviewId} className="px-5 py-3.5 text-sm">
                    <p className="text-stone-500">
                      <span className="font-semibold text-stone-800">
                        {isAnswer(step)
                          ? 'The member answered'
                          : `${step.decidedBy ?? 'A reviewer'} asked for more`}
                      </span>{' '}
                      · <When iso={step.decidedAt} />
                    </p>
                    {step.notes ? (
                      <p className="mt-1.5 whitespace-pre-line leading-relaxed text-stone-800">
                        {step.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </Card>
          ) : null}

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">What was submitted</h2>
            </div>
            <dl className="divide-y divide-stone-100">
              {[
                ['Status', <Chip key="s">{record.status}</Chip>],
                ...(wasGivenReason
                  ? [
                      [
                        'Reason given',
                        <span key="r">
                          {record.rejectionReasonCode ? (
                            <span className="block font-semibold">
                              {rejectionLabel(record.rejectionReasonCode)}
                            </span>
                          ) : null}
                          {record.rejectionReasonDetails ? (
                            <span className="block whitespace-pre-line">
                              {record.rejectionReasonDetails}
                            </span>
                          ) : null}
                        </span>,
                      ],
                    ]
                  : []),
                [
                  'Member',
                  <span key="m" className="block">
                    <span className="block font-semibold">
                      {result.data.memberName ?? 'Name not available'}
                    </span>
                    <code className="text-[11px] text-stone-400">{record.userId}</code>
                  </span>,
                ],
                ['Submitted', <When key="d" iso={record.submittedAt} />],
                ['Nationality', record.nationality ?? '—'],
                ['Country of residence', record.residenceCountry ?? '—'],
                ['Country claimed', record.targetCountry ?? '—'],
                ['Arrival', record.arrivalDate ?? '—'],
                [
                  'Expertise',
                  record.expertiseAreas.length > 0 ? record.expertiseAreas.join(', ') : '—',
                ],
                [
                  'What they wrote',
                  <span key="w" className="whitespace-pre-line">
                    {result.data.supportingNotes ?? '—'}
                  </span>,
                ],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex gap-4 px-5 py-2.5 text-sm">
                  <dt className="w-44 shrink-0 font-semibold text-stone-500">{label}</dt>
                  <dd className="text-stone-800">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">
                Documents ({documents.length})
              </h2>
            </div>
            {documents.length === 0 ? (
              <p className="px-5 py-6 text-sm text-stone-500">
                No document was attached to this submission.
              </p>
            ) : (
              <ul className="divide-y divide-stone-100">
                {documents.map((document) => {
                  const link = platformLink(document.documentUrl);

                  return (
                    <li key={document.documentId} className="space-y-3 px-5 py-4 text-sm">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-semibold text-stone-800">
                          {humanise(document.documentType)}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {newSince && new Date(document.uploadedAt) >= new Date(newSince) ? (
                            <Chip tone="good">New</Chip>
                          ) : null}
                          <Chip>{document.status}</Chip>
                        </span>
                      </div>

                      <dl className="grid grid-cols-[9rem_1fr] gap-x-4 gap-y-1.5">
                        {[
                          ['Number', document.documentNumber],
                          ['Issued by', document.issuingCountry],
                          ['Issued on', document.issuedOn],
                          ['Expires on', document.expiresOn],
                        ].map(([label, value]) => (
                          <div key={label} className="contents">
                            <dt className="font-semibold text-stone-500">{label}</dt>
                            <dd className="text-stone-800">{value ?? '—'}</dd>
                          </div>
                        ))}
                        <dt className="font-semibold text-stone-500">Uploaded</dt>
                        <dd className="text-stone-800">
                          <When iso={document.uploadedAt} />
                        </dd>
                      </dl>

                      <MediaPreview url={link} label={`${humanise(document.documentType)} image`} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">Selfie</h2>
            </div>
            <div className="px-5 py-4">
              {result.data.selfieUrl ? (
                <MediaPreview url={platformLink(result.data.selfieUrl)} label="Selfie" />
              ) : (
                <p className="text-sm text-stone-500">No selfie was taken with this submission.</p>
              )}
              <p className="mt-3 text-xs text-stone-500">
                Compare the face with the photograph on the document. Links expire after ten
                minutes; reload the page to see them again.
              </p>
            </div>
          </Card>
        </div>

        {record.status === 'Approved' ? (
          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">Already decided</h2>
            </div>

            <div className="space-y-3 px-5 py-5">
              <p className="text-sm text-stone-600">
                This was approved. If the member still has no badge, no tier and no points from
                it, the approval never reached their standing — which happens when something
                marked it approved outside the review route.
              </p>

              <form action={reapply}>
                <button
                  type="submit"
                  className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white"
                >
                  Apply it to their standing
                </button>
              </form>

              <p className="text-xs text-stone-500">
                Decides nothing, and refuses a second run rather than paying the award twice.
              </p>
            </div>
          </Card>
        ) : null}

        <DecisionCard
          appealed={record.status === 'Appealed'}
          appeal={appeal}
          mayAnswer={holds(session.permissions, 'reviewAppeal')}
        >
          <div className="border-b border-stone-100 px-5 py-3">
            <h2 className="text-sm font-bold text-stone-900">Your decision</h2>
          </div>

          <form action={decide} className="space-y-5 px-5 py-5">
            <fieldset>
              <legend className="text-xs font-black uppercase tracking-wider text-stone-500">
                Outcome
              </legend>
              <div className="mt-2 space-y-2">
                {[
                  ['Approve', 'The claim holds. This changes what the member may do.'],
                  [
                    'PartiallyApprove',
                    'Some of the claim holds. The member gets nothing yet, so tell them what is missing.',
                  ],
                  [
                    'NeedMoreInfo',
                    'You cannot tell yet. Say what is missing: the check comes back to the queue when they send it.',
                  ],
                  ['Reject', 'The claim does not hold. Recorded against the member.'],
                  ['Escalate', 'Send it to somebody more senior.'],
                  ['Revoke', 'Withdraw a verification that was granted.'],
                ].map(([value, blurb]) => (
                  <label
                    key={value}
                    className="flex cursor-pointer gap-3 rounded-xl border border-stone-200 px-3.5 py-2.5 transition hover:border-stone-300 hover:bg-stone-50 has-checked:border-amber-400 has-checked:bg-amber-50"
                  >
                    <input
                      type="radio"
                      name="decision"
                      value={value}
                      required
                      className="mt-0.5 h-4 w-4 shrink-0"
                    />
                    <span>
                      <span className="block text-sm font-bold text-stone-900">{value}</span>
                      <span className="block text-xs leading-relaxed text-stone-600">{blurb}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="rejectionReason"
                className="block text-xs font-black uppercase tracking-wider text-stone-500"
              >
                Reason — required to reject
              </label>
              <select
                id="rejectionReason"
                name="rejectionReason"
                defaultValue=""
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
              >
                <option value="">Not a rejection</option>
                {REJECTION_REASONS.map((code) => (
                  <option key={code} value={code}>
                    {rejectionLabel(code)}
                  </option>
                ))}
              </select>
              <RequiredWhen
                field="rejectionReason"
                watch="decision"
                when={['Reject']}
                hint="A rejection needs a reason — it is what the member is told."
              />
            </div>

            <div>
              <label
                htmlFor="details"
                className="block text-xs font-black uppercase tracking-wider text-stone-500"
              >
                What the member is told
              </label>
              <textarea
                id="details"
                name="details"
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                placeholder="Plain words. This reaches the person who submitted it."
              />
            </div>

            <div>
              <label
                htmlFor="notes"
                className="block text-xs font-black uppercase tracking-wider text-stone-500"
              >
                Note for the team
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                placeholder="Stays internal."
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              Record this decision
            </button>

            <p className="text-xs leading-relaxed text-stone-500">
              Recorded against your account, with the time and the outcome. Approvals and
              rejections cannot be taken back from here.
            </p>
          </form>
        </DecisionCard>
      </div>
    </>
  );
}

/** `NationalId` → `National id`. The platform sends enum names. */
function humanise(value: string): string {
  const spaced = value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * The decision, unless the member appealed the last one.
 *
 * <p>
 * That check is answered on its appeal, because the answer there decides both. So
 * this points to the appeal instead of offering the form.
 * </p>
 */
function DecisionCard({
  appealed,
  appeal,
  mayAnswer,
  children,
}: {
  appealed: boolean;
  /** The appeal the reviewer came from. The check itself does not say which it is. */
  appeal?: string;
  mayAnswer: boolean;
  children: React.ReactNode;
}) {
  if (!appealed) return <Card>{children}</Card>;

  return (
    <div>
      <Card>
        <div className="border-b border-stone-100 px-5 py-3">
          <h2 className="text-sm font-bold text-stone-900">Under appeal</h2>
        </div>
        <div className="space-y-4 px-5 py-5 text-sm leading-relaxed text-stone-600">
          <p>
            The member appealed the decision on this check, so it is answered on the appeal and not
            here.
          </p>
          {mayAnswer ? (
            <Link
              href={
                appeal
                  ? `/admin/appeals/${encodeURIComponent(appeal)}`
                  : '/admin/appeals?type=Verification'
              }
              prefetch={false}
              className="inline-block rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              {appeal ? 'Back to the appeal' : 'See the appeals about checks'}
            </Link>
          ) : (
            <p>Answering it needs trust:appeal:review, which your account does not hold.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
