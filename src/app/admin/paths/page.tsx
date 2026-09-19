import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { countries } from '@/lib/admin/intelligence';
import { learningPaths, movePath } from '@/lib/admin/paths';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Learning paths' };

/**
 * The route somebody is walked through when they arrive somewhere new.
 *
 * <p>
 * A path is an ordered set of guides with some steps marked required, which is
 * what lets the platform say "you have done the things that matter" rather than
 * leaving somebody to guess. A path with no required steps says nothing: it is a
 * reading list wearing the shape of a checklist, and this page says so.
 * </p>
 *
 * <p>
 * Restoring brings a path back as a draft. Republishing is a second decision —
 * the same rule the country directory keeps, for the same reason.
 * </p>
 */
export default async function PathsPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; error?: string; done?: string }>;
}) {
  const { country, error, done } = await searchParams;
  const { permitted } = await requirePermission('manageLearningPaths', '/admin/paths');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Learning paths" />
        <Failure status={403} message="Your account does not hold guides:knowledge:paths:manage." />
      </>
    );
  }

  const known = await countries();
  const selected =
    country ?? (known.ok && known.data.length > 0 ? known.data[0].countryCode : undefined);

  const paths = selected ? await learningPaths(selected) : null;

  async function move(formData: FormData): Promise<void> {
    'use server';

    const where = String(formData.get('country') ?? '');
    const key = String(formData.get('key') ?? '');
    const action = String(formData.get('action') ?? '');

    const back = (message: string): never =>
      redirect(
        `/admin/paths?country=${encodeURIComponent(where)}&error=${encodeURIComponent(message)}`
      );

    if (action !== 'publish' && action !== 'archive' && action !== 'restore') {
      back('Choose what to do.');
    }

    const outcome = await movePath(where, key, action as 'publish' | 'archive' | 'restore');

    if (!outcome.ok) {
      back(outcome.message);
      return;
    }

    revalidatePath('/admin/paths');
    redirect(`/admin/paths?country=${encodeURIComponent(where)}&done=${action}`);
  }

  const withoutRequiredSteps = paths?.ok
    ? paths.data.filter((path) => path.status === 'published' && path.requiredStepCount === 0)
    : [];

  return (
    <>
      <PageHeader
        title="Learning paths"
        lead="What somebody is walked through when they arrive. Required steps are what make it a path rather than a reading list."
      />

      {!known.ok ? (
        <Failure message={known.message} status={known.status} />
      ) : (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {known.data.map((entry) => (
            <a
              key={entry.countryCode}
              href={`/admin/paths?country=${entry.countryCode}`}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                selected === entry.countryCode
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {entry.countryCode}
            </a>
          ))}
        </div>
      )}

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
          {done === 'publish'
            ? 'Published. Newcomers are walked through it now.'
            : done === 'archive'
              ? 'Withdrawn. The steps stay — they record what the advice was.'
              : 'Back as a draft. Republishing is a second decision.'}
        </p>
      ) : null}

      {withoutRequiredSteps.length > 0 ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {withoutRequiredSteps.length} published path
            {withoutRequiredSteps.length === 1 ? ' has' : 's have'} no required steps.
          </b>{' '}
          Nobody can finish one, so the platform can never tell somebody they are ready.
        </p>
      ) : null}

      {!paths ? (
        <Empty title="Pick a country" detail="Paths belong to one country at a time." />
      ) : !paths.ok ? (
        <Failure message={paths.message} status={paths.status} />
      ) : paths.data.length === 0 ? (
        <Empty
          title={`No paths for ${selected}`}
          detail="Somebody arriving is left to find their own way through the guides."
        />
      ) : (
        <div className="space-y-3">
          {paths.data.map((path) => (
            <Card key={path.learningPathId}>
              <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip
                      tone={
                        path.status === 'published'
                          ? 'good'
                          : path.status === 'draft'
                            ? 'warn'
                            : 'neutral'
                      }
                    >
                      {path.status}
                    </Chip>
                    <Chip tone="neutral">
                      {path.stepCount} step{path.stepCount === 1 ? '' : 's'}
                    </Chip>
                    <Chip tone={path.requiredStepCount > 0 ? 'info' : 'bad'}>
                      {path.requiredStepCount} required
                    </Chip>
                    {path.language ? <Chip tone="info">{path.language}</Chip> : null}
                  </div>

                  <p className="mt-2 text-base font-bold text-stone-900">{path.title}</p>
                  {path.description ? (
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">
                      {path.description}
                    </p>
                  ) : null}
                  <p className="mt-1 font-mono text-[11px] text-stone-500">{path.key}</p>

                  {path.requiredStepCount === 0 ? (
                    <p className="mt-1.5 text-sm text-amber-800">
                      No required steps — nobody can finish this, so it can never be completed.
                    </p>
                  ) : null}
                </div>

                <form action={move} className="flex flex-wrap gap-2">
                  <input type="hidden" name="country" value={selected ?? ''} />
                  <input type="hidden" name="key" value={path.key} />

                  {path.status === 'published' ? (
                    <button
                      type="submit"
                      name="action"
                      value="archive"
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Withdraw
                    </button>
                  ) : path.status === 'draft' ? (
                    <button
                      type="submit"
                      name="action"
                      value="publish"
                      className="rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-stone-800"
                    >
                      Publish
                    </button>
                  ) : (
                    <button
                      type="submit"
                      name="action"
                      value="restore"
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Back to draft
                    </button>
                  )}
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
