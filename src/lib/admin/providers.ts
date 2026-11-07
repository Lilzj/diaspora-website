import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Businesses members are sent to, and the two decisions staff make about them.
 *
 * <p>
 * Suspending is a judgement about conduct, made on the provider's Trust case.
 * Featuring is editorial and earns nothing: no rating, no completeness score and
 * no payment puts a provider in the carousel — somebody chose it.
 * </p>
 */

export interface ProviderSummary {
  providerId: string;
  slug: string;
  name: string;
  summary: string | null;
  providerType: string;
  status: string;
  category: { name?: string; key?: string } | null;
  location: { cityName?: string | null; countryCode?: string | null } | null;
  reviewSummary: { averageRating?: number; reviewCount?: number } | null;
  isVerified: boolean;
  isFeatured: boolean;
}

export interface ProviderPage {
  items: ProviderSummary[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number | null;
}

/** Only Active appears in discovery by default; the rest are here to be worked on. */
export const PROVIDER_STATUSES = [
  'Active',
  'PendingReview',
  'Draft',
  'Suspended',
  'Closed',
] as const;

export async function providers(
  options: { query?: string; featuredOnly?: boolean } = {}
): Promise<ApiResult<ProviderPage>> {
  const search = new URLSearchParams({ limit: '25' });
  if (options.query) search.set('query', options.query);
  if (options.featuredOnly) search.set('featuredOnly', 'true');

  return api<ProviderPage>(`/providers?${search}`);
}

export async function featuredProviders(): Promise<ApiResult<ProviderPage>> {
  return api<ProviderPage>('/providers/featured?limit=25');
}

// Suspending and reinstating a provider: neither the owner's status route nor the
// staff route `POST /providers/moderation/{id}` is open to staff any more (7 Nov
// 2026). A provider is decided on its Trust case (content type `provider`): a hide
// pending review or a confirmed removal suspends it, a restore reinstates it, and
// the note is the reason its team is shown.

/**
 * Puts a provider into the featured carousel, or takes it out.
 *
 * <p>
 * <b>Nothing could do this until 19 September 2026.</b> The aggregate has had the
 * flag since it was written, no route ever set it, and
 * <code>GET /providers/featured</code> therefore answered with an empty list for
 * its whole life — a carousel members could see and nobody could fill.
 * </p>
 */
export async function setProviderFeatured(
  providerId: string,
  isFeatured: boolean,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/providers/${providerId}/featured`, {
    method: 'PUT',
    body: { isFeatured, reason: reason || null },
  });
}
