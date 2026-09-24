import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  FRAUD_REASONS,
  JOB_MODERATION_ACTIONS,
  jobReports,
  moderateJobPosting,
  resolveJobReport,
} from '@/lib/admin/jobs';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Jobs' };

/**
 * Reports about job adverts.
 *
 * <p>
 * The reports about money come first, and the platform sorts them that way rather
 * than the console: an advert that asks a candidate to pay for a visa, a course or
 * a background check takes from somebody who has just arrived, has no income yet
 * and has nobody to ask whether that is normal. Those flag on the first report;
 * everything else waits for a second.
 * </p>
 *
 * <p>
 * The number to read before deciding is not on the card being decided. It is how
 * many upheld reports the <b>employer</b> already has across every advert they
 * have placed — three upheld fee demands from one company is a different thing
 * from three unrelated complaints, and that pattern is what recruitment fraud
 * looks like from the outside.
 * </p>
 */
export default async function JobsModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ all?: string; error?: string; done?: string }>;
}) {
  const { all, error, done } = await searchParams;
  const openOnly = all !== '1';

  const { permitted } = await requirePermission('jobsModerate', '/admin/jobs');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Jobs" />
        <Failure status={403} message="Your account does not hold jobs:moderate." />
      </>
    );
  }

  const result = await jobReports({ openOnly });

  const fraud = result.ok
    ? result.data.filter(
        (report) => FRAUD_REASONS.includes(report.reason) && report.status === 'Open'
      )
    : [];

  async function resolve(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/jobs?error=${encodeURIComponent(message)}`);

    const reportId = String(formData.get('reportId') ?? '');
    const upheld = String(formData.get('upheld') ?? '') === 'yes';
    const resolution = String(formData.get('resolution') ?? '').trim();
    const hidePosting = formData.get('hidePosting') === 'on';

    if (!resolution) back('A resolution is what the next moderator reads. Write one.');

    const outcome = await resolveJobReport(reportId, upheld, resolution, upheld && hidePosting);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/jobs');
    redirect(`/admin/jobs?done=${upheld ? 'upheld' : 'dismissed'}`);
  }

  async function act(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/jobs?error=${encodeURIComponent(message)}`);

    const postingId = String(formData.get('postingId') ?? '');
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (!action) back('Choose what to do with the advert.');
    if (action !== 'Unhide' && !reason) back('Everything but lifting a hide needs a reason.');

    const outcome = await moderateJobPosting(postingId, action, reason);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/jobs');
    redirect(`/admin/jobs?done=${encodeURIComponent(action.toLowerCase())}`);
  }

  return (
    <>
      <PageHeader
        title="Jobs"
        lead="Reports about job adverts. The ones about money come first, and they flag an advert on sight."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/admin/jobs"
          className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
            openOnly
              ? 'border-stone-900 bg-stone-900 text-white'
              : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
          }`}
        >
          Open
        </a>
        <a
          href="/admin/jobs?all=1"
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

      {fraud.length > 0 ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm text-coral-700"
        >
          <b>
            {fraud.length} open report{fraud.length === 1 ? '' : 's'} about money.
          </b>{' '}
          Somebody is being asked to pay to be hired. These are already flagged and are at the top.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty
          title={openOnly ? 'No open reports' : 'No reports at all'}
          detail="Nothing has been reported about a job advert."
        />
      ) : (
        <div className="space-y-4">
          {result.data.map((report) => {
            const isFraud = FRAUD_REASONS.includes(report.reason);

            return (
              <Card key={report.reportId}>
                <div className="border-b border-stone-100 px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone={report.status === 'Open' ? 'warn' : 'neutral'}>
                      {report.status}
                    </Chip>
                    <Chip tone={isFraud ? 'bad' : 'neutral'}>{report.reason}</Chip>
                    <Chip
                      tone={
                        report.postingModerationState === 'Hidden'
                          ? 'bad'
                          : report.postingModerationState === 'Flagged'
                            ? 'warn'
                            : 'good'
                      }
                    >
                      Advert {report.postingModerationState.toLowerCase()}
                    </Chip>
                    {report.totalReportsOnPosting > 1 ? (
                      <Chip tone="warn">
                        {report.totalReportsOnPosting} reports — one decision closes them all
                      </Chip>
                    ) : null}
                    {report.employerUpheldReports > 0 ? (
                      <Chip tone="bad">
                        {report.employerUpheldReports} upheld against this employer
                      </Chip>
                    ) : null}
                  </div>

                  <p className="mt-2 text-base font-bold text-stone-900">{report.postingTitle}</p>
                  <p className="mt-0.5 text-xs text-stone-500">
                    Advertised by {report.employerName} · reported{' '}
                    <When iso={report.createdAt} />
                  </p>

                  {report.detail ? (
                    <div className="mt-3">
                      <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                        What the reporter said
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-stone-800">
                        {report.detail}
                      </p>
                    </div>
                  ) : null}

                  {isFraud && report.employerUpheldReports > 0 ? (
                    <p className="mt-2.5 rounded-lg border border-coral-300 bg-coral-50 px-3 py-2 text-sm font-medium text-coral-700">
                      This employer has had {report.employerUpheldReports} report
                      {report.employerUpheldReports === 1 ? '' : 's'} upheld before. A pattern of
                      charging candidates is the shape recruitment fraud takes.
                    </p>
                  ) : null}
                </div>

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
                      <input type="hidden" name="reportId" value={report.reportId} />

                      <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                        Resolution — kept on the trail, not sent to the reporter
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
                          name="hidePosting"
                          defaultChecked={isFraud}
                          className="h-4 w-4 rounded border-stone-300"
                        />
                        Also take the advert down (upholding only)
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
                          Dismiss — and clear the flag
                        </button>
                      </div>
                    </form>

                    <form action={act} className="flex flex-wrap items-end gap-3 px-5 py-4">
                      <input type="hidden" name="postingId" value={report.postingId} />

                      <label className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        Act on the advert
                        <select
                          name="action"
                          required
                          defaultValue=""
                          className="mt-1 block rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                        >
                          <option value="" disabled>
                            Choose…
                          </option>
                          {JOB_MODERATION_ACTIONS.map((entry) => (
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
                          placeholder="Required for everything but lifting a hide."
                        />
                      <RequiredWhen
                        field="reason"
                        watch="action"
                        unless={['Unhide']}
                        hint="Everything but lifting a hide needs a reason."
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
            );
          })}
        </div>
      )}
    </>
  );
}
