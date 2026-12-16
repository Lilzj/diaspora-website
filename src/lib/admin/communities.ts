import 'server-only';

import { api, type ApiResult } from './api';

/**
 * New communities, waiting for Diaspora to open them.
 *
 * <p>
 * A member who starts a community is told "Diaspora reviews new communities before
 * anyone else can find or join them", and the platform files it as Pending. Opening
 * it (<code>POST /communities/{idOrSlug}/open</code>) is a platform administrator's
 * act, and until 16 Dec 2026 nothing listed the Pending ones, so no administrator
 * could find a community to open: every community a member started waited forever.
 * <code>GET /communities/pending</code> is that list.
 * </p>
 *
 * <p>
 * Shapes are declared from the C#, not from OpenAPI (which carries no bodies):
 * <code>ListPendingCommunitiesQuery : IQuery&lt;IReadOnlyList&lt;PendingCommunityResponse&gt;&gt;</code>,
 * so the data is a plain list, not a page. A wrong declaration here is a crashed
 * page, not a type error.
 * </p>
 */

/** The platform's rule for this queue: the Admin or SuperAdmin role, nothing less. */
export const PLATFORM_ADMINISTRATOR_ROLES = ['Admin', 'SuperAdmin'] as const;

export function isPlatformAdministrator(role: string | null | undefined): boolean {
  const lowered = (role ?? '').toLowerCase();
  return PLATFORM_ADMINISTRATOR_ROLES.some((entry) => entry.toLowerCase() === lowered);
}

/** <code>CommunityResponse</code>, the fields this queue reads. */
export interface PendingCommunityDetails {
  id: string;
  slug: string;
  name: string;
  /** <code>CommunityType</code> by name, e.g. <code>InterestCommunity</code>. */
  type: string;
  origin: { countryCode: string | null; regionName: string | null };
  tagline: string | null;
  description: string | null;
  status: string;
  /** <code>Public</code>, <code>Unlisted</code> or <code>Private</code>. */
  visibility: string;
  createdAt: string | null;
}

/** <code>PendingCommunityResponse</code>. */
export interface PendingCommunity {
  community: PendingCommunityDetails;
  /** Who proposed it, its owner. Null if no owner is on record. */
  ownerUserId: string | null;
  /** Null when the platform cannot resolve the name; never the identifier. */
  ownerName: string | null;
}

/** The most the platform returns in one read. */
export const PENDING_LIMIT = 100;

/** The communities waiting to be opened, oldest first. */
export async function pendingCommunities(limit = PENDING_LIMIT): Promise<ApiResult<PendingCommunity[]>> {
  return api<PendingCommunity[]>(`/communities/pending?limit=${limit}`);
}

/** Opens a pending community. The platform answers with the community, now Active. */
export async function openCommunity(id: string): Promise<ApiResult<PendingCommunityDetails>> {
  return api<PendingCommunityDetails>(`/communities/${encodeURIComponent(id)}/open`, { method: 'POST' });
}

/** "InterestCommunity" reads as "Interest community". */
export function communityTypeLabel(type: string): string {
  const words = type.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
