import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  GUIDE_STATES,
  addGuideNote,
  guideQueue,
  hideGuide,
  unhideGuide,
} from '@/lib/admin/listings';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Guides' };

/**
 * Guides a moderator has to look at.
 *
 * <p>
 * The one queue here with no reporter and no reason attached: a guide is flagged
 * by the platform or hidden by a moderator, and what is waiting is a judgement
 * about the writing itself. Hiding demands a reason and lifting a hide does not,
 * which is the platform's asymmetry and worth keeping visible — friction belongs
 * on the restricting side of a decision.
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

  const { permitted } = await requirePermission('guidesModerate', '/admin/guides');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Guides" />
        <Failure status={403} message="Your account does not hold guides:moderate." />
      </>
    );
  }

  const result = await guideQueue(active);

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/guides?error=${encodeURIComponent(message)}`);

    const guideId = String(formData.get('guideId') ?? '');
    const intent = String(formData.get('intent') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (intent === 'hide' && !reason) {
      back('Hiding takes a reason — an action nobody can explain later should not be possible.');
    }

    if (intent === 'note' && !reason) back('An empty note records nothing.');

    const outcome =
      intent === 'hide'
        ? await hideGuide(guideId, reason)
        : intent === 'unhide'
          ? await unhideGuide(guideId)
          : intent === 'note'
            ? await addGuideNote(guideId, reason)
            : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/guides');
    redirect(`/admin/guides?state=${active}&done=${intent}`);
  }

  return (
    <>
      <PageHeader
        title="Guides"
        lead="What members have written to help each other settle, waiting on a moderator. Hiding is reversible and lifting one restores exactly what was there."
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

      {done ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {done === 'hide' ? 'Guide hidden.' : done === 'unhide' ? 'Guide restored.' : 'Note added.'}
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
                action={decide}
                className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
              >
                <input type="hidden" name="guideId" value={guide.guideId} />

                <label className="min-w-[18rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Reason or note — required to hide, not to lift
                  <input
                    name="reason"
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="What is wrong with it, in a sentence."
                  />
                <RequiredWhen
                  field="reason"
                  button="intent"
                  when={['hide', 'note']}
                  hint="Hiding takes a reason, and a note with nothing in it records nothing."
                />
                </label>

                <div className="flex flex-wrap gap-2">
                  {guide.moderationState === 'Hidden' ? (
                    <button
                      type="submit"
                      name="intent"
                      value="unhide"
                      className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600"
                    >
                      Put it back
                    </button>
                  ) : (
                    <button
                      type="submit"
                      name="intent"
                      value="hide"
                      className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                    >
                      Hide it
                    </button>
                  )}

                  <button
                    type="submit"
                    name="intent"
                    value="note"
                    className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                  >
                    Note only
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
