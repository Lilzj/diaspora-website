import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  MARKETPLACE_ACTIONS,
  MARKETPLACE_OUTCOMES,
  MARKETPLACE_STATUSES,
  marketplaceReports,
  moderateMarketplaceListing,
  resolveMarketplaceReport,
} from '@/lib/admin/listings';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Marketplace' };

/**
 * Reports about things members are selling.
 *
 * <p>
 * Closing one report here closes every open report on the same listing. That is
 * the platform's behaviour and not a shortcut taken by this page — a moderator
 * looks at a listing, not at a report — but it is invisible unless somebody says
 * so, and a moderator who does not know it will work the same listing five times.
 * </p>
 */
export default async function MarketplaceModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string; done?: string }>;
}) {
  const { status, error, done } = await searchParams;
  const active = MARKETPLACE_STATUSES.includes(status as (typeof MARKETPLACE_STATUSES)[number])
    ? (status as string)
    : 'Open';

  const { permitted } = await requirePermission('marketplaceModerate', '/admin/marketplace');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Marketplace" />
        <Failure status={403} message="Your account does not hold marketplace:moderate." />
      </>
    );
  }

  const result = await marketplaceReports(active);

  async function resolve(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/marketplace?error=${encodeURIComponent(message)}`);

    const reportId = String(formData.get('reportId') ?? '');
    const outcome = String(formData.get('outcome') ?? '');
    const resolution = String(formData.get('resolution') ?? '').trim();

    if (!outcome) back('Choose an outcome.');
    if (!resolution) back('A resolution is what the next moderator reads. Write one.');

    const answered = await resolveMarketplaceReport(reportId, outcome, resolution);

    if (!answered.ok) {
      back(answered.message);
      return;
    }

    revalidatePath('/admin/marketplace');
    redirect(`/admin/marketplace?done=${encodeURIComponent(outcome.toLowerCase())}`);
  }

  async function act(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/marketplace?error=${encodeURIComponent(message)}`);

    const listingId = String(formData.get('listingId') ?? '');
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (!action) back('Choose what to do with the listing.');

    // The platform requires a reason for everything but a restore, and the seller
    // is told which of hide and suspend happened to them.
    if (action !== 'Restore' && !reason) back('Everything but a restore needs a reason.');

    const applied = await moderateMarketplaceListing(listingId, action, reason);

    if (!applied.ok) {
      back(applied.message);
      return;
    }

    revalidatePath('/admin/marketplace');
    redirect(`/admin/marketplace?done=${encodeURIComponent(action.toLowerCase())}`);
  }

  return (
    <>
      <PageHeader
        title="Marketplace"
        lead="Reports about listings. A decision closes every open report on the same listing, not just this one."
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
          Recorded: {done}.
        </p>
      ) : null}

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
                <div className="divide-y divide-stone-100 border-t border-stone-100 bg-stone-50">
                  <form action={act} className="flex flex-wrap items-end gap-3 px-5 py-4">
                    <input type="hidden" name="listingId" value={report.listingId} />

                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      First, the listing
                      <select
                        name="action"
                        required
                        defaultValue=""
                        className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      >
                        <option value="" disabled>
                          Choose…
                        </option>
                        {MARKETPLACE_ACTIONS.map((entry) => (
                          <option key={entry.value} value={entry.value} title={entry.blurb}>
                            {entry.value} — {entry.blurb}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="min-w-[16rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                      Reason
                      <input
                        name="reason"
                        className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        placeholder="Required for everything but a restore."
                      />
                    <RequiredWhen
                      field="reason"
                      watch="action"
                      unless={['Restore']}
                      hint="Everything but a restore needs a reason."
                    />
                    </label>

                    <button
                      type="submit"
                      className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Apply
                    </button>
                  </form>

                  <form action={resolve} className="space-y-3 px-5 py-4">
                    <input type="hidden" name="reportId" value={report.reportId} />

                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Then close the report — kept on the trail, never sent verbatim
                      <input
                        name="resolution"
                        required
                        className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        placeholder="What you found, in a sentence."
                      />
                    </label>

                    <div className="flex flex-wrap gap-2">
                      {MARKETPLACE_OUTCOMES.map((entry) => (
                        <button
                          key={entry.value}
                          type="submit"
                          name="outcome"
                          value={entry.value}
                          title={entry.blurb}
                          className={
                            entry.value === 'Actioned'
                              ? 'rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800'
                              : 'rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100'
                          }
                        >
                          {entry.value}
                        </button>
                      ))}
                    </div>
                  </form>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
