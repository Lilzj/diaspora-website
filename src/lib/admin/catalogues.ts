import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The reference data every vertical sorts itself into.
 *
 * <p>
 * Closer to a schema change than to a moderation decision, which is why each of
 * these is an Admin grant rather than a Moderator one: renaming a category
 * renames it on every listing already filed under it, and deactivating one hides
 * a shelf members were using.
 * </p>
 *
 * <p>
 * Two modules, two shapes. Marketplace keys its categories by string and carries
 * a materialised path and a listing count; guides keys by string too but has no
 * count and a different update contract. They are kept apart here rather than
 * flattened, for the reason every other pair in this console is.
 * </p>
 */

export interface MarketplaceCategory {
  categoryId: string;
  key: string;
  name: string;
  description: string | null;
  parentKey: string | null;
  /** Materialised path — what makes the flat list a tree. */
  path: string;
  depth: number;
  iconKey: string | null;
  order: number;
  isActive: boolean;
  /** How many listings would be affected by a change here. */
  listingCount: number;
}

export async function marketplaceCategories(): Promise<ApiResult<MarketplaceCategory[]>> {
  return api<MarketplaceCategory[]>('/marketplace/categories?includeInactive=true');
}

/**
 * Rewrites a marketplace category.
 *
 * <p>
 * <b>A full replace, not a patch.</b> <code>Order</code> defaults to zero and
 * <code>IsActive</code> to true on the platform's record, so a client that sent
 * only the field it meant to change would blank the description and the icon and
 * reorder the whole shelf to zero. The console therefore sends the row back
 * whole, derived from what it just read.
 * </p>
 */
export async function updateMarketplaceCategory(
  category: MarketplaceCategory,
  changes: { name?: string; description?: string | null; isActive?: boolean }
): Promise<ApiResult<unknown>> {
  return api(`/marketplace/categories/${encodeURIComponent(category.key)}`, {
    method: 'PUT',
    body: {
      name: changes.name ?? category.name,
      description:
        changes.description === undefined ? category.description : changes.description,
      iconKey: category.iconKey,
      order: category.order,
      isActive: changes.isActive ?? category.isActive,
    },
  });
}

export interface GuideCategory {
  categoryId: string;
  key: string;
  name: string;
  description: string | null;
  icon: string | null;
  order: number;
  isActive: boolean;
  parentKey: string | null;
}

export async function guideCategories(): Promise<ApiResult<GuideCategory[]>> {
  return api<GuideCategory[]>('/guides/categories?includeInactive=true');
}

/**
 * Rewrites a guide category.
 *
 * <p>
 * <b>Not a partial update.</b> Name and order are required and everything absent
 * is cleared, so the console sends the whole row back — a client that sent only
 * the field it changed would silently blank the description and the icon.
 * </p>
 */
export async function updateGuideCategory(
  category: GuideCategory,
  changes: { name?: string; description?: string | null }
): Promise<ApiResult<unknown>> {
  return api(`/guides/categories/${encodeURIComponent(category.key)}`, {
    method: 'PUT',
    body: {
      name: changes.name ?? category.name,
      description:
        changes.description === undefined ? category.description : changes.description,
      icon: category.icon,
      order: category.order,
      parentKey: category.parentKey,
    },
  });
}

/** Retires a guide category. Guides already filed under it keep their filing. */
export async function deactivateGuideCategory(key: string): Promise<ApiResult<unknown>> {
  return api(`/guides/categories/${encodeURIComponent(key)}`, { method: 'DELETE' });
}
