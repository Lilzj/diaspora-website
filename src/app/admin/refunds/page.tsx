import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { decideRefund, money, pendingRefunds } from '@/lib/admin/refunds';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Refunds' };

/**
 * Members asking for their money back.
 *
 * <p>
 * The only queue in this console where pressing a button moves money. Approving
 * refunds the payer in the same change — the platform calls the processor and
 * attaches the refund before the request returns, so there is no second step and
 * no way to approve provisionally.
 * </p>
 *
 * <p>
 * A note is required either way, and is recorded with the decision. It does
 * **not** reach the member yet: nothing sends a refund decision to anyone
 * (checked 6 Nov 2026), so an approved payer hears only that money came back
 * and a refused one hears nothing. The page says so rather than promising it.
 * </p>
 */
export default async function RefundsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { permitted } = await requirePermission('paymentsManageAny', '/admin/refunds');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Refunds" />
        <Failure status={403} message="Your account does not hold financial:payments:manage:any." />
      </>
    );
  }

  const result = await pendingRefunds();

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/refunds?error=${encodeURIComponent(message)}`);

    const refundRequestId = String(formData.get('refundRequestId') ?? '');
    const approve = String(formData.get('approve') ?? '') === 'yes';
    const note = String(formData.get('note') ?? '').trim();

    if (!note) back('The member is shown this note. Write one.');

    const outcome = await decideRefund(refundRequestId, approve, note);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/refunds');
    redirect(`/admin/refunds?done=${approve ? 'approved' : 'rejected'}`);
  }

  return (
    <>
      <PageHeader
        title="Refunds"
        lead="Approving pays the money back immediately. There is no provisional approval and no second step."
      />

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
          {done === 'approved'
            ? 'Approved, and the payer has been refunded.'
            : 'Rejected and recorded. The member is not sent the decision yet.'}
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty title="Nothing waiting" detail="No member is asking for their money back." />
      ) : (
        <div className="space-y-4">
          {result.data.map((request) => (
            <Card key={request.refundRequestId}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="warn">{request.status}</Chip>
                    <Chip tone="neutral">{request.reason}</Chip>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-stone-800">{request.note}</p>
                  <p className="mt-1.5 text-xs text-stone-500">
                    Asked <When iso={request.requestedAt} /> · payment{' '}
                    <code className="text-[11px]">{request.paymentIntentId}</code>
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-black tabular-nums text-stone-900">
                    {money(request.amount)}
                  </p>
                  <p className="text-xs text-stone-500">to pay back</p>
                </div>
              </div>

              <form action={decide} className="space-y-3 bg-stone-50 px-5 py-4">
                <input type="hidden" name="refundRequestId" value={request.refundRequestId} />

                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                  Note — recorded with the decision. The member does not see it yet
                  <input
                    name="note"
                    required
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="What you decided, and why."
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    name="approve"
                    value="yes"
                    className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                  >
                    Refund {money(request.amount)}
                  </button>
                  <button
                    type="submit"
                    name="approve"
                    value="no"
                    className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                  >
                    Reject
                  </button>
                </div>
              </form>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
