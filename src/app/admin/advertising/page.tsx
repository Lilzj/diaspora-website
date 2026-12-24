import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { audienceSummary, campaignQueue, decideCampaign, money } from '@/lib/admin/advertising';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Advertising' };

/**
 * Campaigns waiting to be approved or rejected.
 *
 * <p>
 * The one queue here where money moves on the far side of the decision, so the
 * page shows what is being bought, who it would reach and what it would cost
 * before it shows the buttons.
 * </p>
 */
export default async function AdvertisingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { session, permitted } = await requirePermission('advertisingRead', '/admin/advertising');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Advertising" />
        <Failure status={403} message="Your account does not hold financial:advertising:read." />
      </>
    );
  }

  const canDecide = holds(session.permissions, 'advertisingManage');
  const result = await campaignQueue();

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const campaignId = String(formData.get('campaignId') ?? '');
    const decision = String(formData.get('decision') ?? '');
    const note = String(formData.get('note') ?? '').trim();

    const back = (message: string): never =>
      redirect(`/admin/advertising?error=${encodeURIComponent(message)}`);

    if (decision !== 'approve' && decision !== 'reject') back('Choose approve or reject.');

    // The platform requires a reason to reject, and the advertiser is shown it —
    // a rejection they cannot act on is a rejection they will appeal.
    if (decision === 'reject' && !note) back('A rejection needs a reason. The advertiser reads it.');

    const outcome = await decideCampaign(campaignId, decision as 'approve' | 'reject', note);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/advertising');
    redirect(`/admin/advertising?done=${decision}`);
  }

  return (
    <>
      <PageHeader
        title="Advertising"
        lead="Campaigns waiting on a decision, oldest first. Money moves once a campaign is approved, so what it says and who it reaches are both here."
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
          Campaign {done === 'approve' ? 'approved' : 'rejected'}.
        </p>
      ) : null}

      {!canDecide ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You can read this queue but not decide on it — that needs
          <code className="mx-1 text-xs">financial:advertising:manage</code>.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty title="No campaigns waiting" detail="Nothing has been submitted for review." />
      ) : (
        <div className="space-y-4">
          {result.data.map((campaign) => (
            <Card key={campaign.id}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone="warn">{campaign.status}</Chip>
                    <Chip tone="neutral">{campaign.objective}</Chip>
                  </div>
                  <p className="mt-2 text-base font-bold text-stone-900">{campaign.name}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Submitted <When iso={campaign.submittedAt ?? campaign.createdAt} /> · runs from{' '}
                    <When iso={campaign.startsAt} byDate />
                    {campaign.endsAt ? (
                      <>
                        {' '}
                        to <When iso={campaign.endsAt} byDate />
                      </>
                    ) : (
                      ' with no end date'
                    )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-lg font-black tabular-nums text-stone-900">
                    {money(campaign.budget)}
                  </p>
                  <p className="text-xs text-stone-500">budget</p>
                </div>
              </div>

              <div className="grid gap-4 px-5 py-4 sm:grid-cols-2">
                <div>
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                    What it says
                  </h3>
                  {campaign.headline ? (
                    <p className="mt-1.5 text-sm font-bold text-stone-900">{campaign.headline}</p>
                  ) : null}
                  {campaign.body ? (
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{campaign.body}</p>
                  ) : null}
                  {campaign.callToActionLabel ? (
                    <p className="mt-2 inline-block rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                      {campaign.callToActionLabel}
                    </p>
                  ) : null}
                  {!campaign.headline && !campaign.body ? (
                    <p className="mt-1.5 text-sm text-stone-500">
                      No words — the creative is an image.
                    </p>
                  ) : null}
                </div>

                <div>
                  <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                    Who it reaches
                  </h3>
                  <p className="mt-1.5 text-sm text-stone-700">
                    {audienceSummary(campaign.audience)}
                  </p>
                  {campaign.audience.isEveryone ? (
                    <p className="mt-1 text-xs text-amber-800">
                      Untargeted: this would be shown across the whole platform.
                    </p>
                  ) : null}
                </div>
              </div>

              {canDecide ? (
                <form
                  action={decide}
                  className="space-y-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
                >
                  <input type="hidden" name="campaignId" value={campaign.id} />

                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                    Note — required to reject, shown to the advertiser
                    <input
                      name="note"
                      className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      placeholder="What needs to change, or why it cannot run."
                    />
                  <RequiredWhen
                    field="note"
                    button="decision"
                    when={['reject']}
                    hint="A rejection needs a reason. The advertiser reads it."
                  />
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      name="decision"
                      value="approve"
                      className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600"
                    >
                      Approve
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="reject"
                      className="rounded-lg border border-coral-300 bg-white px-3.5 py-2 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Reject
                    </button>
                  </div>
                </form>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
