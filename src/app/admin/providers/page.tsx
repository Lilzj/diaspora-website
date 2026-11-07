import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { CaseLink } from '@/components/admin/CaseLink';
import { RequiredWhen } from '@/components/admin/RequiredWhen';
import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { featuredProviders, providers, setProviderFeatured } from '@/lib/admin/providers';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Providers' };

/**
 * Businesses members are sent to.
 *
 * <p>
 * Two decisions live around here and they are not the same kind of thing.
 * Suspending is a judgement about conduct, and <b>since 7 Nov 2026 it is made on
 * the provider's Trust case</b>: a hide pending review or a confirmed removal
 * suspends it, a restore reinstates it, and the note is the reason its team is
 * shown. The staff route this page used is gone. Featuring is editorial: nothing
 * about a provider's own record earns it — not the rating, not the completeness,
 * not payment — somebody chose it, and the carousel is a promise that these are
 * worth opening.
 * </p>
 *
 * <p>
 * Which is why only an active provider can be featured. A suspended or
 * unpublished business in the carousel is either a dead link or an advertisement
 * for something the platform took down.
 * </p>
 */
export default async function ProvidersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: string; error?: string; done?: string }>;
}) {
  const { q, view, error, done } = await searchParams;
  const featuredView = view === 'featured';

  const { session, permitted } = await requirePermission('providersAdminister', '/admin/providers');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Providers" />
        <Failure status={403} message="Your account does not hold providers:administer." />
      </>
    );
  }

  const canCase = holds(session.permissions, 'trustModerate');
  const result = featuredView ? await featuredProviders() : await providers({ query: q });
  const from = featuredView
    ? '/admin/providers?view=featured'
    : q
      ? `/admin/providers?q=${encodeURIComponent(q)}`
      : '/admin/providers';

  async function act(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/providers?error=${encodeURIComponent(message)}`);

    const providerId = String(formData.get('providerId') ?? '');
    const intent = String(formData.get('intent') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    const outcome =
      intent === 'feature'
        ? await setProviderFeatured(providerId, true, reason)
        : intent === 'unfeature'
          ? await setProviderFeatured(providerId, false, reason)
          : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/providers');
    redirect(`/admin/providers?done=${intent}`);
  }

  return (
    <>
      <PageHeader
        title="Providers"
        lead="Businesses members are sent to. Suspending is a judgement, made on the provider's Trust case; featuring is a choice, made here."
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          <a
            href="/admin/providers"
            className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
              featuredView
                ? 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                : 'border-stone-900 bg-stone-900 text-white'
            }`}
          >
            All
          </a>
          <a
            href="/admin/providers?view=featured"
            className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
              featuredView
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            The carousel
          </a>
        </div>

        {!featuredView ? (
          <form className="flex gap-2">
            <input
              name="q"
              defaultValue={q ?? ''}
              placeholder="Name or trade"
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-800"
            />
            <button
              type="submit"
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
            >
              Find
            </button>
          </form>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done === 'feature' || done === 'unfeature' ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {done === 'feature' ? 'Featured. It appears in the carousel now.' : 'Taken out of the carousel.'}
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.items.length === 0 ? (
        <Empty
          title={featuredView ? 'The carousel is empty' : 'Nothing found'}
          detail={
            featuredView
              ? 'Nothing has been featured. Members see an empty row where this goes.'
              : 'No provider matches.'
          }
        />
      ) : (
        <div className="space-y-3">
          {result.data.items.map((provider) => (
            <Card key={provider.providerId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip
                    tone={
                      provider.status === 'Active'
                        ? 'good'
                        : provider.status === 'Suspended'
                          ? 'bad'
                          : 'warn'
                    }
                  >
                    {provider.status}
                  </Chip>
                  <Chip tone="neutral">{provider.providerType}</Chip>
                  {provider.isVerified ? <Chip tone="good">Verified</Chip> : null}
                  {provider.isFeatured ? <Chip tone="info">In the carousel</Chip> : null}
                </div>

                <p className="mt-2 text-base font-bold text-stone-900">{provider.name}</p>
                {provider.summary ? (
                  <p className="mt-1 text-sm leading-relaxed text-stone-700">{provider.summary}</p>
                ) : null}
                <p className="mt-1 text-xs text-stone-500">
                  {provider.category?.name ?? 'Uncategorised'}
                  {provider.location?.cityName ? ` · ${provider.location.cityName}` : ''}
                  {provider.location?.countryCode ? `, ${provider.location.countryCode}` : ''}
                  {provider.reviewSummary?.reviewCount
                    ? ` · ${provider.reviewSummary.averageRating?.toFixed(1)} from ${provider.reviewSummary.reviewCount} review${provider.reviewSummary.reviewCount === 1 ? '' : 's'}`
                    : ' · no reviews yet'}
                </p>
              </div>

              <form
                action={act}
                className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-white px-5 py-3"
              >
                <input type="hidden" name="providerId" value={provider.providerId} />

                <label className="min-w-[16rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Why — required to feature, recorded with the change
                  <input
                    name="reason"
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="Why it belongs in the carousel."
                  />
                  <RequiredWhen
                    field="reason"
                    button="intent"
                    when={['feature']}
                    hint="Featuring needs a reason; taking one out does not."
                  />
                </label>

                {provider.isFeatured ? (
                  <button
                    type="submit"
                    name="intent"
                    value="unfeature"
                    className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                  >
                    Take out of the carousel
                  </button>
                ) : (
                  <button
                    type="submit"
                    name="intent"
                    value="feature"
                    disabled={provider.status !== 'Active'}
                    title={
                      provider.status !== 'Active'
                        ? 'Only a provider members can open may be featured.'
                        : undefined
                    }
                    className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300"
                  >
                    Feature it
                  </button>
                )}
              </form>

              <CaseLink
                contentType="provider"
                contentId={provider.providerId}
                from={from}
                canModerate={canCase}
              />
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
