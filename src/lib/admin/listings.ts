import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Reports about homes, marketplace listings and guides.
 *
 * <p>
 * Three modules with the same job and three different contracts, kept apart here
 * rather than flattened into a shape none of them would recognise. Housing
 * resolves with <code>upheld</code> and answers with a plain list; marketplace
 * resolves with an <code>outcome</code> word and pages by cursor; guides has no
 * reports at all, only a state a moderator moves.
 * </p>
 *
 * <p>
 * Every string the platform parses — an action, an outcome, a state — is written
 * here as the platform spells it, taken from its own switch statements. A word it
 * does not recognise is refused rather than guessed at, so a wrong one here is a
 * moderator staring at a refusal they cannot act on.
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

/**
 * Closes a housing report.
 *
 * <p>
 * <code>hideListing</code> is a decision apart from <code>upheld</code>, and the
 * platform keeps them apart: a report can be well founded about a detail that
 * does not warrant taking somebody's home listing down. Dismissing clears an
 * automatic flag, so a listing flagged by the threshold and found to be nothing
 * goes back into discovery instead of being quietly penalised.
 * </p>
 */
export async function resolveHousingReport(
  reportId: string,
  upheld: boolean,
  resolution?: string,
  hideListing = false
): Promise<ApiResult<unknown>> {
  return api(`/housing/moderation/reports/${reportId}/resolve`, {
    method: 'POST',
    body: { upheld, resolution: resolution || null, hideListing },
  });
}

/** The housing handler's own switch, in its own words. */
export const HOUSING_ACTIONS = [
  { value: 'Hide', blurb: 'Out of view while it is looked at.' },
  { value: 'Suspend', blurb: 'Looked at, and it stays down.' },
  { value: 'Clear', blurb: 'Nothing wrong with it. Back into discovery.' },
  { value: 'Archive', blurb: 'Closed and filed.' },
  { value: 'Note', blurb: 'Adds to the trail and changes nothing.' },
] as const;

export async function moderateHousingListing(
  listingId: string,
  action: string,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/housing/moderation/listings/${listingId}`, {
    method: 'POST',
    body: { action, reason: reason || null },
  });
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

/**
 * The only two outcomes the platform accepts.
 *
 * <p>
 * Anything else is refused outright rather than read as a dismissal, which is why
 * these are quoted from the handler instead of invented to read nicely.
 * </p>
 */
export const MARKETPLACE_OUTCOMES = [
  { value: 'Actioned', blurb: 'Upheld. Something was done to the listing.' },
  { value: 'Dismissed', blurb: 'Looked at and found to be nothing. Clears an automatic flag.' },
] as const;

/**
 * Closes a marketplace report — <b>and every other open report on that listing</b>.
 *
 * <p>
 * The platform resolves the siblings deliberately: a moderator looks at a
 * listing, not at a report, and closing one of five would put the same listing
 * back at the top of the queue four more times. The page says so above the
 * buttons, because a moderator who does not know it will double-count their own
 * work.
 * </p>
 */
export async function resolveMarketplaceReport(
  reportId: string,
  outcome: string,
  resolution?: string
): Promise<ApiResult<unknown>> {
  return api(`/marketplace/moderation/reports/${reportId}`, {
    method: 'POST',
    body: { outcome, resolution: resolution || null },
  });
}

/** The marketplace switch. Hide is "we are looking"; Suspend is "we looked". */
export const MARKETPLACE_ACTIONS = [
  { value: 'Flag', blurb: 'Marks it for a moderator without taking it down.' },
  { value: 'Hide', blurb: 'Out of view while it is looked at.' },
  { value: 'Suspend', blurb: 'Looked at, and it stays down. The seller is told.' },
  { value: 'Restore', blurb: 'Puts it back. The one action that needs no reason.' },
  { value: 'Note', blurb: 'Adds to the trail and changes nothing.' },
] as const;

/** Acts on the listing itself, which is a separate decision from closing the report. */
export async function moderateMarketplaceListing(
  listingId: string,
  action: string,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/marketplace/moderation/listings/${listingId}`, {
    method: 'POST',
    body: { action, reason: reason || null },
  });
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

/**
 * Takes a guide off every public surface, reversibly.
 *
 * <p>
 * The platform requires a reason to hide and none to lift, and the asymmetry is
 * on purpose: friction belongs on the restricting side of a decision, never on
 * the side that undoes it.
 * </p>
 */
export async function hideGuide(guideId: string, reason: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/hide`, { method: 'POST', body: { reason } });
}

export async function unhideGuide(guideId: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/unhide`, { method: 'POST' });
}

/** Append-only. A trail that can be tidied records what somebody later wished. */
export async function addGuideNote(guideId: string, note: string): Promise<ApiResult<unknown>> {
  return api(`/guides/${guideId}/moderation-notes`, { method: 'POST', body: { note } });
}
