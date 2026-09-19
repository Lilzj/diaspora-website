import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  accommodationTypes,
  communityLifeCatalogue,
  deactivateGuideCategory,
  guideCategories,
  housingAmenities,
  marketplaceCategories,
  updateGuideCategory,
  updateMarketplaceCategory,
} from '@/lib/admin/catalogues';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Catalogues' };

/**
 * The shelves every vertical files itself into.
 *
 * <p>
 * Closer to a schema change than to a moderation decision, and treated that way:
 * renaming a category renames it on every listing already filed under it, and
 * retiring one takes a shelf away from members who were using it. So the listing
 * count sits next to the name, because it is the number that says how much a
 * change here costs.
 * </p>
 *
 * <p>
 * Both platform routes are full replaces rather than patches, so every change
 * sends the whole row back. A console that sent only the changed field would
 * blank the descriptions and reorder the taxonomy to zero.
 * </p>
 */
export default async function CataloguesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { session, permitted } = await requirePermission(
    'marketplaceCategoriesManage',
    '/admin/catalogues'
  );

  const canEditGuides = holds(session.permissions, 'guideCategoriesManage');

  if (!permitted && !canEditGuides) {
    return (
      <>
        <PageHeader title="Catalogues" />
        <Failure
          status={403}
          message="Your account holds neither marketplace:categories:manage nor guides:categories:manage."
        />
      </>
    );
  }

  // The housing and community-life shelves are read by anybody, so they are shown to
  // whoever reached this page rather than behind a third and fourth gate. Changing them
  // needs housing:catalogue:manage and community-life:catalogue:manage, which the console
  // does not offer: a shelf is closer to a schema change than to a setting, and adding one
  // from a list of text boxes is not how that decision should be made.
  const [commerce, guides, homes, amenities, life] = await Promise.all([
    permitted ? marketplaceCategories() : null,
    canEditGuides ? guideCategories() : null,
    accommodationTypes(),
    housingAmenities(),
    communityLifeCatalogue(),
  ]);

  async function retire(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/catalogues?error=${encodeURIComponent(message)}`);

    const which = String(formData.get('which') ?? '');
    const key = String(formData.get('key') ?? '');
    const activate = String(formData.get('activate') ?? '') === 'yes';

    if (which === 'guide' && !activate) {
      const outcome = await deactivateGuideCategory(key);
      if (!outcome.ok) {
        back(outcome.message);
        return;
      }
    } else if (which === 'marketplace') {
      // The row is re-read rather than trusted from the form: the platform replaces
      // the whole record, and a stale hidden field would reorder the shelf.
      const current = await marketplaceCategories();

      if (!current.ok) {
        back(current.message);
        return;
      }

      const row = current.data.find((entry) => entry.key === key);

      if (!row) {
        back('That category is no longer in the catalogue.');
        return;
      }

      const outcome = await updateMarketplaceCategory(row, { isActive: activate });

      if (!outcome.ok) {
        back(outcome.message);
        return;
      }
    } else {
      const current = await guideCategories();

      if (!current.ok) {
        back(current.message);
        return;
      }

      const row = current.data.find((entry) => entry.key === key);

      if (!row) {
        back('That category is no longer in the catalogue.');
        return;
      }

      const outcome = await updateGuideCategory(row, {});

      if (!outcome.ok) {
        back(outcome.message);
        return;
      }
    }

    revalidatePath('/admin/catalogues');
    redirect(`/admin/catalogues?done=${activate ? 'restored' : 'retired'}`);
  }

  return (
    <>
      <PageHeader
        title="Catalogues"
        lead="The shelves everything is filed into. A change here reaches every listing already on the shelf."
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
          Category {done}.
        </p>
      ) : null}

      {commerce ? (
        <section className="mb-7">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Marketplace
          </h2>

          {!commerce.ok ? (
            <Failure message={commerce.message} status={commerce.status} />
          ) : commerce.data.length === 0 ? (
            <Empty title="No categories" detail="Nothing can be listed until a shelf exists." />
          ) : (
            <Card>
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Category</Th>
                    <Th>Listings</Th>
                    <Th>State</Th>
                    <Th>Change</Th>
                  </tr>
                </thead>
                <tbody>
                  {commerce.data.map((category) => (
                    <tr key={category.categoryId}>
                      <Td>
                        <span
                          className="font-bold text-stone-900"
                          style={{ paddingLeft: `${category.depth * 14}px` }}
                        >
                          {category.name}
                        </span>
                        <p
                          className="mt-0.5 font-mono text-[11px] text-stone-500"
                          style={{ paddingLeft: `${category.depth * 14}px` }}
                        >
                          {category.path}
                        </p>
                      </Td>
                      <Td className="tabular-nums">
                        {category.listingCount > 0 ? (
                          category.listingCount.toLocaleString('en-GB')
                        ) : (
                          <span className="text-stone-400">none</span>
                        )}
                      </Td>
                      <Td>
                        <Chip tone={category.isActive ? 'good' : 'neutral'}>
                          {category.isActive ? 'open' : 'retired'}
                        </Chip>
                      </Td>
                      <Td>
                        <form action={retire}>
                          <input type="hidden" name="which" value="marketplace" />
                          <input type="hidden" name="key" value={category.key} />
                          <button
                            type="submit"
                            name="activate"
                            value={category.isActive ? 'no' : 'yes'}
                            title={
                              category.isActive && category.listingCount > 0
                                ? `${category.listingCount} listings are filed here`
                                : undefined
                            }
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                          >
                            {category.isActive ? 'Retire' : 'Reopen'}
                          </button>
                        </form>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </Card>
          )}
        </section>
      ) : null}

      {guides ? (
        <section>
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Guides
          </h2>

          {!guides.ok ? (
            <Failure message={guides.message} status={guides.status} />
          ) : guides.data.length === 0 ? (
            <Empty title="No categories" detail="No guide can be filed until a shelf exists." />
          ) : (
            <Card>
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Category</Th>
                    <Th>Order</Th>
                    <Th>State</Th>
                    <Th>Change</Th>
                  </tr>
                </thead>
                <tbody>
                  {guides.data.map((category) => (
                    <tr key={category.categoryId}>
                      <Td>
                        <span className="font-bold text-stone-900">{category.name}</span>
                        <p className="mt-0.5 font-mono text-[11px] text-stone-500">
                          {category.parentKey ? `${category.parentKey} / ` : ''}
                          {category.key}
                        </p>
                        {category.description ? (
                          <p className="mt-0.5 text-xs text-stone-600">{category.description}</p>
                        ) : null}
                      </Td>
                      <Td className="tabular-nums">{category.order}</Td>
                      <Td>
                        <Chip tone={category.isActive ? 'good' : 'neutral'}>
                          {category.isActive ? 'open' : 'retired'}
                        </Chip>
                      </Td>
                      <Td>
                        {category.isActive ? (
                          <form action={retire}>
                            <input type="hidden" name="which" value="guide" />
                            <input type="hidden" name="key" value={category.key} />
                            <button
                              type="submit"
                              name="activate"
                              value="no"
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                            >
                              Retire
                            </button>
                          </form>
                        ) : (
                          <span className="text-xs text-stone-400">—</span>
                        )}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </Card>
          )}
        </section>
      ) : null}

      <section className="mt-7">
        <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
          Homes
        </h2>

        {!homes.ok ? (
          <Failure message={homes.message} status={homes.status} />
        ) : homes.data.length === 0 ? (
          <Empty title="No accommodation types" detail="No home can be listed as anything." />
        ) : (
          <Card>
            <TableWrap>
              <thead>
                <tr>
                  <Th>Type</Th>
                  <Th>Shape</Th>
                  <Th>Order</Th>
                </tr>
              </thead>
              <tbody>
                {homes.data.map((type) => (
                  <tr key={type.id}>
                    <Td>
                      <span className="font-bold text-stone-900">{type.name}</span>
                      <p className="mt-0.5 font-mono text-[11px] text-stone-500">{type.key}</p>
                      {type.description ? (
                        <p className="mt-0.5 text-xs text-stone-600">{type.description}</p>
                      ) : null}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1.5">
                        {type.isShared ? <Chip tone="info">A room, not a place</Chip> : null}
                        {type.isTemporary ? <Chip tone="info">While looking</Chip> : null}
                        {!type.isShared && !type.isTemporary ? (
                          <span className="text-xs text-stone-400">a whole home, to live in</span>
                        ) : null}
                      </div>
                    </Td>
                    <Td className="tabular-nums">{type.order}</Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
          </Card>
        )}

        {amenities.ok && amenities.data.length > 0 ? (
          <Card>
            <div className="px-5 py-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                Amenities
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {amenities.data.map((amenity) => (
                  <Chip
                    key={amenity.key}
                    tone={amenity.isAccessibilityFeature ? 'good' : 'neutral'}
                  >
                    {amenity.name}
                  </Chip>
                ))}
              </div>
              <p className="mt-2 text-xs text-stone-500">
                {amenities.data.filter((entry) => entry.isAccessibilityFeature).length} of{' '}
                {amenities.data.length} are accessibility features rather than conveniences — a
                distinction a member filtering on a wheelchair needs the platform to keep.
              </p>
            </div>
          </Card>
        ) : null}
      </section>

      <section className="mt-7">
        <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
          Events and organizations
        </h2>

        {!life.ok ? (
          <Failure message={life.message} status={life.status} />
        ) : (
          <Card>
            <TableWrap>
              <thead>
                <tr>
                  <Th>Event category</Th>
                  <Th>Group</Th>
                  <Th>Asks for an RSVP</Th>
                </tr>
              </thead>
              <tbody>
                {life.data.eventCategories.map((category) => (
                  <tr key={category.key}>
                    <Td>
                      <span className="font-bold text-stone-900">{category.name}</span>
                      <p className="mt-0.5 font-mono text-[11px] text-stone-500">{category.key}</p>
                    </Td>
                    <Td className="text-xs">{category.groupName ?? '—'}</Td>
                    <Td>
                      <Chip tone={category.defaultsToRsvp ? 'info' : 'neutral'}>
                        {category.defaultsToRsvp ? 'by default' : 'no'}
                      </Chip>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>

            <div className="border-t border-stone-100 px-5 py-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                Organization types
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {life.data.organizationTypes.map((type) => (
                  <Chip key={type.key} tone="neutral">
                    {type.name}
                  </Chip>
                ))}
              </div>
            </div>
          </Card>
        )}
      </section>
    </>
  );
}
