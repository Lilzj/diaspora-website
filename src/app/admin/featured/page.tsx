import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { featuredGuides, unfeatureGuide } from '@/lib/admin/featuring';
import { featuredProviders, setProviderFeatured } from '@/lib/admin/providers';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Featured' };

/**
 * Everything the platform is currently putting in front of people.
 *
 * <p>
 * None of it is earned. Every row here is somebody's editorial choice, made in
 * the platform's name, and the reason this page exists is that those choices are
 * otherwise invisible: each vertical has its own carousel, nobody sees them
 * together, and a guide featured eighteen months ago stays featured until
 * somebody thinks to look.
 * </p>
 *
 * <p>
 * Read-and-withdraw. Adding something is a decision made where that thing lives —
 * on the providers page, on a guide — because choosing what to promote needs the
 * thing in front of you, and a list of everything promotable is not that.
 * </p>
 */
export default async function FeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { session, permitted } = await requirePermission('featureGuides', '/admin/featured');

  const canFeatureProviders = holds(session.permissions, 'providersAdminister');

  if (!permitted && !canFeatureProviders) {
    return (
      <>
        <PageHeader title="Featured" />
        <Failure
          status={403}
          message="Your account holds neither guides:feature nor providers:administer."
        />
      </>
    );
  }

  const [guides, businesses] = await Promise.all([
    permitted ? featuredGuides() : null,
    canFeatureProviders ? featuredProviders() : null,
  ]);

  async function withdraw(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/featured?error=${encodeURIComponent(message)}`);

    const id = String(formData.get('id') ?? '');
    const kind = String(formData.get('kind') ?? '');

    const outcome =
      kind === 'guide'
        ? await unfeatureGuide(id)
        : kind === 'provider'
          ? await setProviderFeatured(id, false)
          : null;

    if (outcome === null) back('Choose what to withdraw.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/featured');
    redirect('/admin/featured?done=1');
  }

  const total =
    (guides?.ok ? guides.data.items.length : 0) + (businesses?.ok ? businesses.data.items.length : 0);

  return (
    <>
      <PageHeader
        title="Featured"
        lead="Everything the platform is currently putting in front of people, in its own name. None of it is earned."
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
          Withdrawn. It is no longer promoted anywhere.
        </p>
      ) : null}

      {total === 0 && (guides?.ok ?? true) && (businesses?.ok ?? true) ? (
        <Empty
          title="Nothing is being promoted"
          detail="Every carousel on the platform is empty. Members see the blank rows where these go."
        />
      ) : null}

      {guides ? (
        <section className="mb-7">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Guides
          </h2>

          {!guides.ok ? (
            <Failure message={guides.message} status={guides.status} />
          ) : guides.data.items.length === 0 ? (
            <Empty title="No featured guides" detail="The guides carousel is empty." />
          ) : (
            <div className="space-y-3">
              {guides.data.items.map((guide) => (
                <Card key={guide.guideId}>
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip tone={guide.status === 'Published' ? 'good' : 'bad'}>
                          {guide.status}
                        </Chip>
                        <Chip tone="info">{guide.countryCode}</Chip>
                        <Chip tone="neutral">{guide.categoryKey}</Chip>
                        {guide.isVerified ? <Chip tone="good">Verified</Chip> : null}
                      </div>
                      <p className="mt-2 text-base font-bold text-stone-900">{guide.title}</p>
                      {guide.excerpt ? (
                        <p className="mt-1 text-sm leading-relaxed text-stone-700">
                          {guide.excerpt}
                        </p>
                      ) : null}
                      {guide.status !== 'Published' ? (
                        <p className="mt-1.5 text-sm font-bold text-coral-700">
                          Promoted while not published — members follow this to nothing.
                        </p>
                      ) : null}
                    </div>

                    <form action={withdraw}>
                      <input type="hidden" name="id" value={guide.guideId} />
                      <input type="hidden" name="kind" value="guide" />
                      <button
                        type="submit"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                      >
                        Withdraw
                      </button>
                    </form>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {businesses ? (
        <section>
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Providers
          </h2>

          {!businesses.ok ? (
            <Failure message={businesses.message} status={businesses.status} />
          ) : businesses.data.items.length === 0 ? (
            <Empty
              title="No featured providers"
              detail="The provider carousel is empty. Add one from the providers page."
            />
          ) : (
            <div className="space-y-3">
              {businesses.data.items.map((provider) => (
                <Card key={provider.providerId}>
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip tone={provider.status === 'Active' ? 'good' : 'bad'}>
                          {provider.status}
                        </Chip>
                        <Chip tone="neutral">{provider.providerType}</Chip>
                        {provider.isVerified ? <Chip tone="good">Verified</Chip> : null}
                      </div>
                      <p className="mt-2 text-base font-bold text-stone-900">{provider.name}</p>
                      {provider.summary ? (
                        <p className="mt-1 text-sm leading-relaxed text-stone-700">
                          {provider.summary}
                        </p>
                      ) : null}
                      {provider.status !== 'Active' ? (
                        <p className="mt-1.5 text-sm font-bold text-coral-700">
                          Promoted while {provider.status.toLowerCase()} — members follow this to
                          nothing.
                        </p>
                      ) : null}
                    </div>

                    <form action={withdraw}>
                      <input type="hidden" name="id" value={provider.providerId} />
                      <input type="hidden" name="kind" value="provider" />
                      <button
                        type="submit"
                        className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                      >
                        Withdraw
                      </button>
                    </form>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </>
  );
}
