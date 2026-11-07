import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { CaseLink } from '@/components/admin/CaseLink';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { GUIDE_STATES, addGuideNote, guideQueue } from '@/lib/admin/listings';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Guides' };

/**
 * Guides a moderator has to look at.
 *
 * <p>
 * The one queue here with no reporter attached: a guide is flagged by the
 * platform or hidden, and what is waiting is a judgement about the writing.
 * <b>Since 7 Nov 2026 that judgement is made on the guide's Trust case</b> — the
 * hide and unhide routes this page used are gone — with a reason code and a note
 * the author reads, and a second member of staff for a removal.
 * </p>
 *
 * <p>
 * The moderation note stays here: it is append-only, records, and acts on
 * nothing, so it is not a decision and needs no case.
 * </p>
 */
export default async function GuidesModerationPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string; error?: string; done?: string }>;
}) {
  const { state, error, done } = await searchParams;
  const active = GUIDE_STATES.includes(state as (typeof GUIDE_STATES)[number])
    ? (state as string)
    : 'Flagged';

  const { session, permitted } = await requirePermission('guidesModerate', '/admin/guides');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Guides" />
        <Failure status={403} message="Your account does not hold guides:moderate." />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = await guideQueue(active);
  const from = `/admin/guides?state=${active}`;

  async function note(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/guides?state=${active}&error=${encodeURIComponent(message)}`);

    const guideId = String(formData.get('guideId') ?? '');
    const text = String(formData.get('note') ?? '').trim();

    if (!text) back('An empty note records nothing.');

    const outcome = await addGuideNote(guideId, text);

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/guides');
    redirect(`/admin/guides?state=${active}&done=note`);
  }

  return (
    <>
      <PageHeader
        title="Guides"
        lead="What members have written to help each other settle, waiting on a moderator. Each guide is decided on its Trust case; a note here only adds to the trail."
      />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {GUIDE_STATES.map((entry) => (
          <a
            key={entry}
            href={`/admin/guides?state=${entry}`}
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

      {done === 'note' ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          Note added to the trail. Nothing about the guide changed.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title={`Nothing ${active.toLowerCase()}`}
          detail={
            active === 'Clear'
              ? 'No guide is in the resting state — or none matches this filter.'
              : 'No guide is waiting on a moderator.'
          }
        />
      ) : (
        <div className="space-y-4">
          {result.data.items.map((guide) => (
            <Card key={guide.guideId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={guide.moderationState === 'Clear' ? 'good' : 'warn'}>
                    {guide.moderationState}
                  </Chip>
                  <Chip tone="neutral">{guide.status}</Chip>
                  <Chip tone="info">{guide.countryCode}</Chip>
                  <Chip tone="info">{guide.categoryKey}</Chip>
                  {guide.openSuggestions > 0 ? (
                    <Chip tone="info">
                      {guide.openSuggestions} open suggestion
                      {guide.openSuggestions === 1 ? '' : 's'}
                    </Chip>
                  ) : null}
                </div>
                <p className="mt-2 text-base font-bold text-stone-900">{guide.title}</p>
                <p className="mt-0.5 text-xs text-stone-500">
                  <code className="text-[11px]">{guide.slug}</code>
                  {guide.updatedAt ? (
                    <>
                      {' · last changed '}
                      <When iso={guide.updatedAt} />
                    </>
                  ) : null}
                </p>
              </div>

              <form
                action={note}
                className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-white px-5 py-3"
              >
                <input type="hidden" name="guideId" value={guide.guideId} />

                <label className="min-w-[18rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Note — added to the trail, never shown to readers, changes nothing
                  <input
                    name="note"
                    required
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="What you noticed, for the next moderator."
                  />
                </label>

                <button
                  type="submit"
                  className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                >
                  Add a note
                </button>
              </form>

              <CaseLink contentType="guide" contentId={guide.guideId} from={from} canModerate={canCase} />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
