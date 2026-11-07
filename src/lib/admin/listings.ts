import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Reports about homes, marketplace listings and guides — as views.
 *
 * <p>
 * Three modules with the same job and three different contracts, kept apart here
 * rather than flattened into a shape none of them would recognise. Housing
 * answers with a plain list; marketplace pages by cursor; guides has no reports
 * at all, only a state.
 * </p>
 *
 * <p>
 * <b>None of them is decided here any more (7 Nov 2026).</b> Resolving a report,
 * hiding, suspending, clearing or restoring a listing, and hiding or lifting a
 * guide were each a route of the module's own; all are gone. Staff decide on the
 * content's Trust case (<code>trust.ts</code>), and the module carries the
 * decision out and closes these reports. What remains here is reading, and the
 * guide's append-only note, which records and acts on nothing.
 * </p>
 */

export interface CursorPagedResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number | null;
}

// ── Housing ─────────────────────────────────────────────────────────────────

export interface HousingReport {
  id: string;
  listingId: string;
  listingTitle: string;
  landlordId: string;
  landlordName: string;
  reason: string;
  detail: string | null;
  status: string;
  resolution: string | null;
  resolvedAt: string | null;
  /** Upheld reports against this landlord, not this listing. Reads as a pattern. */
  landlordUpheldReports: number;
  createdAt: string;
}

/**
 * The housing queue.
 *
 * <p>
 * Both flags are sent explicitly even though the platform defaults both to true:
 * a console whose behaviour is the server's default is a console that changes
 * silently when the default does.
 * </p>
 *
 * <p>
 * This one route answers with a plain list — no cursor, no total — while its two
 * neighbours page. The shape is the platform's, not an oversight here.
 * </p>
 */
export async function housingReports(
  options: { openOnly?: boolean; scamsFirst?: boolean } = {}
): Promise<ApiResult<HousingReport[]>> {
  const query = new URLSearchParams({
    openOnly: String(options.openOnly ?? true),
    scamsFirst: String(options.scamsFirst ?? true),
    limit: '50',
  });

  return api<HousingReport[]>(`/housing/moderation/reports?${query}`);
}

// ── Marketplace ─────────────────────────────────────────────────────────────

export interface ListingReport {
  reportId: string;
  listingId: string;
  listingTitle: string;
  sellerId: string;
  sellerName: string;
  reason: string;
  detail: string | null;
  status: string;
  totalReportsOnListing: number;
  reporterId: string | null;
  resolution: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

/** The platform's report statuses, as it names them on the wire. */
export const MARKETPLACE_STATUSES = ['Open', 'Reviewing', 'Actioned', 'Dismissed'] as const;

export async function marketplaceReports(
  status = 'Open'
): Promise<ApiResult<CursorPagedResult<ListingReport>>> {
  const query = new URLSearchParams({ status, limit: '25' });

  return api<CursorPagedResult<ListingReport>>(`/marketplace/moderation/queue?${query}`);
}

// ── Guides ──────────────────────────────────────────────────────────────────

export interface GuideQueueItem {
  guideId: string;
  slug: string;
  title: string;
  authorId: string;
  status: string;
  moderationState: string;
  countryCode: string;
  categoryKey: string;
  openSuggestions: number;
  updatedAt: string | null;
}

/** The three moderation states. Clear is the resting one and not worth queueing. */
export const GUIDE_STATES = ['Flagged', 'Hidden', 'Clear'] as const;

export async function guideQueue(
  moderationState?: string
): Promise<ApiResult<CursorPagedResult<GuideQueueItem>>> {
  const query = new URLSearchParams({ limit: '25' });
  if (moderationState) query.set('moderationState', moderationState);

  return api<CursorPagedResult<GuideQueueItem>>(`/guides/moderation/queue?${query}`);
}

/** Append-only. A trail that can be tidied records what somebody later wished. */
export async function addGuideNote(guideId: string, note: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/moderation-notes`, { method: 'POST', body: { note } });
}
