import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { NOTICE_STATUSES, noticeQueue, verifyNotice } from '@/lib/admin/notices';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Official notices' };

/**
 * Notices waiting for somebody to confirm the authority really issued them.
 *
 * <p>
 * One question, and not the obvious one: not whether the notice is true, but
 * whether that body published it. A notice sourced from a forwarded screenshot is
 * refused here whatever it says, and goes back to the desk as a draft with the
 * note attached.
 * </p>
 */
export default async function NoticesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; error?: string; done?: string }>;
}) {
  const { status, error, done } = await searchParams;
  const active = NOTICE_STATUSES.includes(status as (typeof NOTICE_STATUSES)[number])
    ? (status as string)
    : 'Submitted';

  const { session, permitted } = await requirePermission('verifyNotices', '/admin/notices');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Official notices" />
        <Failure
          status={403}
          message="Your account does not hold guides:intelligence:notices:verify."
        />
      </>
    );
  }

  // The platform draws the verifying line at the role, not at the permission: the
  // person who transcribes a notice must not be the one who confirms it.
  const canVerify = session.role === 'Admin' || session.role === 'SuperAdmin';

  const result = await noticeQueue(active);

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/notices?error=${encodeURIComponent(message)}`);

    const noticeId = String(formData.get('noticeId') ?? '');
    const approved = String(formData.get('approved') ?? '') === 'yes';
    const note = String(formData.get('note') ?? '').trim();

    if (!approved && !note) back('A refusal needs a note — the editor gets the notice back with it.');

    const outcome = await verifyNotice(noticeId, approved, note);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/notices');
    redirect(`/admin/notices?done=${approved ? 'confirmed' : 'refused'}`);
  }

  return (
    <>
      <PageHeader
        title="Official notices"
        lead="Did that authority really issue this? That is the only question here — not whether the notice is true."
      >
        <a href="/admin/notices/new" className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600">
          New notice
        </a>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {NOTICE_STATUSES.map((entry) => (
          <a
            key={entry}
            href={`/admin/notices?status=${entry}`}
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
          {done === 'published'
            ? 'Notice published. Members see it as posted by Diaspora platform admin.'
            : done === 'saved'
              ? 'Notice saved as a draft.'
              : `Source ${done}.`}
        </p>
      ) : null}

      {!canVerify ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You can read this queue but not decide on it. Confirming a source is kept apart from
          writing one on purpose — a workflow where the person who transcribes also approves is a
          verification step that verifies nothing.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title={`Nothing ${active.toLowerCase()}`}
          detail="No notice sits at this point in the workflow."
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((card) => (
            <Card key={card.officialNoticeId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip
                    tone={
                      card.severity === 'Critical'
                        ? 'bad'
                        : card.severity === 'High'
                          ? 'warn'
                          : 'neutral'
                    }
                  >
                    {card.severity}
                  </Chip>
                  <Chip tone="neutral">{card.status}</Chip>
                  <Chip
                    tone={
                      card.verificationStatus === 'Verified'
                        ? 'good'
                        : card.verificationStatus === 'Rejected'
                          ? 'bad'
                          : 'warn'
                    }
                  >
                    Source {card.verificationStatus.toLowerCase()}
                  </Chip>
                  <Chip tone="info">
                    {card.countryCode}
                    {card.region ? ` · ${card.region}` : ''}
                  </Chip>
                </div>

                <p className="mt-2 text-base font-bold text-stone-900">{card.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-700">{card.summary}</p>
                <p className="mt-2 text-xs text-stone-500">
                  Attributed to {card.authorityName}
                  {card.authorityShortName ? ` (${card.authorityShortName})` : ''} ·{' '}
                  {card.authorityType} · {card.categoryName}
                </p>
              </div>

              {canVerify ? (
                <form
                  action={decide}
                  className="space-y-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
                >
                  <input type="hidden" name="noticeId" value={card.officialNoticeId} />

                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                    Note — required to refuse, read by the editor and never by members
                    <input
                      name="note"
                      className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      placeholder="Where you checked, or what did not hold up."
                    />
                  <RequiredWhen
                    field="note"
                    button="approved"
                    when={['no']}
                    hint="A refusal needs a note — the editor gets the notice back with it."
                  />
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      name="approved"
                      value="yes"
                      className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600"
                    >
                      The authority issued this
                    </button>
                    <button
                      type="submit"
                      name="approved"
                      value="no"
                      className="rounded-lg border border-coral-300 bg-white px-3.5 py-2 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Send it back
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
