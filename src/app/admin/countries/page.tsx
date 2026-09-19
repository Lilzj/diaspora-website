import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { countries } from '@/lib/admin/intelligence';
import {
  archiveCountry,
  countryDirectory,
  publishCountry,
  restoreCountry,
  unpublishCountry,
} from '@/lib/admin/knowledge';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Country pages' };

/**
 * The shelf a member lands on when they pick where they are going.
 *
 * <p>
 * Writing a country and publishing it are separate decisions, and the platform
 * keeps them apart at the one place it matters: restoring an archived country
 * brings it back to the desk <b>unpublished</b>, so a country retired for a
 * reason does not reappear in front of readers because somebody undid the
 * retirement.
 * </p>
 *
 * <p>
 * An unpublished country with guides filed under it is the case worth acting on:
 * the writing is done and nobody can read it.
 * </p>
 */
export default async function CountriesPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; error?: string; done?: string }>;
}) {
  const { country, error, done } = await searchParams;
  const { permitted } = await requirePermission('manageKnowledgeDirectory', '/admin/countries');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Country pages" />
        <Failure
          status={403}
          message="Your account does not hold guides:knowledge:directory:manage."
        />
      </>
    );
  }

  const listed = await countries();
  const detail = country ? await countryDirectory(country) : null;

  async function act(formData: FormData): Promise<void> {
    'use server';

    const code = String(formData.get('country') ?? '');
    const intent = String(formData.get('intent') ?? '');

    const back = (message: string): never =>
      redirect(`/admin/countries?error=${encodeURIComponent(message)}`);

    const outcome =
      intent === 'publish'
        ? await publishCountry(code)
        : intent === 'unpublish'
          ? await unpublishCountry(code)
          : intent === 'archive'
            ? await archiveCountry(code)
            : intent === 'restore'
              ? await restoreCountry(code)
              : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/countries');
    redirect(`/admin/countries?done=${intent}`);
  }

  const unpublishedWithWriting = listed.ok
    ? listed.data.filter((entry) => !entry.isPublished && entry.guideCount > 0)
    : [];

  return (
    <>
      <PageHeader
        title="Country pages"
        lead="Where a member lands when they pick where they are going. Writing one and publishing it are separate decisions."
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
          {done === 'publish'
            ? 'Published. Readers can see it now.'
            : done === 'unpublish'
              ? 'Taken off the reader surface. The arrangement is untouched.'
              : done === 'archive'
                ? 'Retired. It can come back.'
                : 'Back on the desk, unpublished — publishing is a second decision.'}
        </p>
      ) : null}

      {unpublishedWithWriting.length > 0 ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {unpublishedWithWriting.length} unpublished countr
            {unpublishedWithWriting.length === 1 ? 'y has' : 'ies have'} guides written for
            {unpublishedWithWriting.length === 1 ? ' it' : ' them'}.
          </b>{' '}
          The work is done and nobody can read it:{' '}
          {unpublishedWithWriting.map((entry) => entry.displayName).join(', ')}.
        </p>
      ) : null}

      {!listed.ok ? (
        <Failure message={listed.message} status={listed.status} />
      ) : listed.data.length === 0 ? (
        <Empty title="No countries" detail="The platform holds knowledge for nowhere yet." />
      ) : (
        <div className="space-y-3">
          {listed.data.map((entry) => (
            <Card key={entry.countryCode}>
              <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Chip tone={entry.isPublished ? 'good' : 'warn'}>
                      {entry.isPublished ? 'Readable' : 'Not published'}
                    </Chip>
                    <Chip tone="info">{entry.countryCode}</Chip>
                    <Chip tone="neutral">
                      {entry.guideCount} guide{entry.guideCount === 1 ? '' : 's'}
                    </Chip>
                    <Chip tone="neutral">
                      {entry.categoryCount} section{entry.categoryCount === 1 ? '' : 's'}
                    </Chip>
                  </div>

                  <p className="mt-2 text-base font-bold text-stone-900">{entry.displayName}</p>
                  {entry.summary ? (
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{entry.summary}</p>
                  ) : (
                    <p className="mt-1 text-sm text-stone-500">Nothing written about it yet.</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={`/admin/countries?country=${entry.countryCode}`}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                  >
                    Open
                  </a>

                  <form action={act}>
                    <input type="hidden" name="country" value={entry.countryCode} />
                    <button
                      type="submit"
                      name="intent"
                      value={entry.isPublished ? 'unpublish' : 'publish'}
                      className={
                        entry.isPublished
                          ? 'rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100'
                          : 'rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-stone-800'
                      }
                    >
                      {entry.isPublished ? 'Take it down' : 'Publish it'}
                    </button>
                  </form>
                </div>
              </div>

              {detail && detail.ok && detail.data.countryCode === entry.countryCode ? (
                <div className="border-t border-stone-100 bg-stone-50 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    The arrangement, hidden rows included
                  </p>

                  {detail.data.entries.length === 0 ? (
                    <p className="mt-1.5 text-sm text-stone-600">
                      Nothing arranged. A published country with no sections is an empty page.
                    </p>
                  ) : (
                    <ul className="mt-1.5 space-y-1">
                      {detail.data.entries.map((row, index) => (
                        <li key={row.entryId ?? row.key ?? index} className="text-sm text-stone-700">
                          {row.isHidden ? (
                            <span className="mr-1.5 text-xs font-bold uppercase text-stone-400">
                              hidden
                            </span>
                          ) : null}
                          {row.title ?? row.key ?? 'Untitled row'}
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="mt-2 text-xs text-stone-500">
                    Revision {detail.data.revision}
                    {detail.data.publishedAt ? (
                      <>
                        {' · published '}
                        <When iso={detail.data.publishedAt} />
                      </>
                    ) : null}
                    {detail.data.languages.length > 0
                      ? ` · ${detail.data.languages.join(', ')}`
                      : null}
                  </p>

                  <form action={act} className="mt-3 flex gap-2">
                    <input type="hidden" name="country" value={entry.countryCode} />
                    <button
                      type="submit"
                      name="intent"
                      value="archive"
                      className="rounded-lg border border-coral-300 bg-white px-3 py-1.5 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Retire the country
                    </button>
                    <button
                      type="submit"
                      name="intent"
                      value="restore"
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Bring it back
                    </button>
                  </form>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
