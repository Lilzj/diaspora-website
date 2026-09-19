import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What staff chose to put in front of everybody.
 *
 * <p>
 * Three carousels, three contracts. Guides feature with a PUT and unfeature with
 * a DELETE and take no body; events take a body with a flag; providers take a
 * body with a flag and a reason, and refuse anything members cannot open. None of
 * them is earned — every one is somebody's editorial choice, which is the point
 * of gathering them on one screen: whoever looks at it is looking at what the
 * platform is currently recommending, in their own name.
 * </p>
 */

export interface FeaturedGuide {
  guideId: string;
  slug: string;
  title: string;
  excerpt: string | null;
  categoryKey: string;
  countryCode: string;
  language: string;
  status: string;
  readingTimeMinutes: number;
  isVerified: boolean;
  isFeatured: boolean;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number | null;
}

export async function featuredGuides(): Promise<ApiResult<CursorPage<FeaturedGuide>>> {
  return api<CursorPage<FeaturedGuide>>('/guides/featured?limit=25');
}

/** Gives a published guide editorial placement. Takes no body. */
export async function featureGuide(guideId: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/featured`, { method: 'PUT' });
}

/** Withdraws placement. Idempotent, so a double press is harmless. */
export async function unfeatureGuide(guideId: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/featured`, { method: 'DELETE' });
}

/** Puts an event on the front of the browse screen, or takes it off. */
export async function setEventFeatured(
  eventId: string,
  isFeatured: boolean
): Promise<ApiResult<unknown>> {
  return api(`/community-life/events/${eventId}/featured`, {
    method: 'PUT',
    body: { isFeatured },
  });
}

/** The same for an organization. */
export async function setOrganizationFeatured(
  organizationId: string,
  isFeatured: boolean
): Promise<ApiResult<unknown>> {
  return api(`/community-life/organizations/${organizationId}/featured`, {
    method: 'PUT',
    body: { isFeatured },
  });
}
