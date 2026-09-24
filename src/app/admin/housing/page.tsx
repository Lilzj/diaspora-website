import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  HOUSING_ACTIONS,
  housingReports,
  moderateHousingListing,
  resolveHousingReport,
} from '@/lib/admin/listings';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Homes' };

/**
 * Reports about homes.
 *
 * <p>
 * The queue that most often contains a scam, which is why the platform sorts
 * those to the front and why upholding a report and taking the listing down are
 * two decisions here rather than one: a report can be right about a detail that
 * does not warrant removing somebody's home listing.
 * </p>
 *
 * <p>
 * The landlord's upheld-report count is shown on every card. One report is an
 * incident; the fourth about the same landlord is a pattern, and a moderator
 * deciding a single card in isolation cannot see the difference.
 * </p>
 */
export default async function HousingModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ all?: string; error?: string; done?: string }>;
}) {
  const { all, error, done } = await searchParams;
  const openOnly = all !== '1';
  const { permitted } = await requirePermission('housingModerate', '/admin/housing');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Homes" />
        <Failure status={403} message="Your account does not hold housing:moderate." />
      </>
    );
  }

  const result = await housingReports({ openOnly });

  async function resolve(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/housing?error=${encodeURIComponent(message)}`);

    const reportId = String(formData.get('reportId') ?? '');
    const upheld = String(formData.get('upheld') ?? '') === 'yes';
    const resolution = String(formData.get('resolution') ?? '').trim();
    const hideListing = formData.get('hideListing') === 'on';

    if (!resolution) back('A resolution is what the next moderator reads. Write one.');

    const outcome = await resolveHousingReport(reportId, upheld, resolution, upheld && hideListing);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/housing');
    redirect(`/admin/housing?done=${upheld ? 'upheld' : 'dismissed'}`);
  }

  async function act(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/housing?error=${encodeURIComponent(message)}`);

    const listingId = String(formData.get('listingId') ?? '');
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (!action) back('Choose what to do with the listing.');
    if (action !== 'Clear' && !reason) back('Every action but a clear needs a reason on the trail.');

    const outcome = await moderateHousingListing(listingId, action, reason);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/housing');
    redirect(`/admin/housing?done=${encodeURIComponent(action.toLowerCase())}`);
  }

  return (
    <>
      <PageHeader
        title="Homes"
        lead="Reports about rental listings, scams first. Upholding a report and taking the listing down are separate decisions."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/admin/housing"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            openOnly
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Open
        </a>
        <a
          href="/admin/housing?all=1"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            openOnly
              ? 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              : 'border-stone-900 bg-stone-900 text-white'
          }`}
        >
          Everything, decided or not
        </a>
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
      ) : result.data.length === 0 ? (
        <Empty
          title={openOnly ? 'No open reports' : 'No reports at all'}
          detail="Nothing has been reported about a home listing."
        />
      ) : (
        <div className="space-y-4">
          {result.data.map((report) => (
            <Card key={report.id}>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone={report.status === 'Open' ? 'warn' : 'neutral'}>{report.status}</Chip>
                    <Chip tone="bad">{report.reason}</Chip>
                    {report.landlordUpheldReports > 0 ? (
                      <Chip tone="bad">
                        {report.landlordUpheldReports} upheld against this landlord
                      </Chip>
                    ) : null}
                  </div>
                  <p className="mt-2 text-base font-bold text-stone-900">{report.listingTitle}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Let by {report.landlordName} · reported <When iso={report.createdAt} />
                  </p>
                </div>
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
                  <form action={resolve} className="space-y-3 px-5 py-4">
                    <input type="hidden" name="reportId" value={report.id} />

                    <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                      Resolution — kept on the trail, not sent to anybody
                      <input
                        name="resolution"
                        required
                        className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        placeholder="What you found, in a sentence."
                      />
                    </label>

                    <label className="flex items-center gap-2 text-sm text-stone-700">
                      <input
                        type="checkbox"
                        name="hideListing"
                        className="h-4 w-4 rounded border-stone-300"
                      />
                      Also take the listing down (upholding only)
                    </label>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        name="upheld"
                        value="yes"
                        className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                      >
                        Uphold
                      </button>
                      <button
                        type="submit"
                        name="upheld"
                        value="no"
                        className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                      >
                        Dismiss — and clear any flag
                      </button>
                    </div>
                  </form>

                  <form action={act} className="flex flex-wrap items-end gap-3 px-5 py-4">
                    <input type="hidden" name="listingId" value={report.listingId} />

                    <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Act on the listing
                      <select
                        name="action"
                        required
                        defaultValue=""
                        className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      >
                        <option value="" disabled>
                          Choose…
                        </option>
                        {HOUSING_ACTIONS.map((entry) => (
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
                        placeholder="Required for everything but a clear."
                      />
                    <RequiredWhen
                      field="reason"
                      watch="action"
                      unless={['Clear']}
                      hint="Every action but a clear needs a reason on the trail."
                    />
                    </label>

                    <button
                      type="submit"
                      className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Apply
                    </button>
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
