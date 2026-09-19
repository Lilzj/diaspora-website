import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What members say about a place, before anybody else sees it.
 *
 * <p>
 * Insights land unapproved and are moderated before they appear, which makes
 * this queue different in kind from the reports queue: nothing here is live yet,
 * so the cost of leaving it is that a member's contribution sits unseen rather
 * than that something harmful stays up.
 * </p>
 */

export interface NeighbourhoodInsight {
  id: string;
  areaId: string;
  category: string;
  body: string;
  label: string | null;
  status: string;
  endorsementCount: number;
  decisionNote: string | null;
  createdAt: string;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor?: string | null;
}

/** `DecideNeighborhoodInsightRequest.Action`, as the platform names them. */
export const INSIGHT_ACTIONS = [
  { value: 'Approve', blurb: 'It appears on the neighbourhood page.' },
  { value: 'Reject', blurb: 'It does not appear. The author is told why.' },
  { value: 'Retire', blurb: 'It was approved and should no longer be shown.' },
] as const;

export async function pendingInsights(limit = 25): Promise<ApiResult<CursorPage<NeighbourhoodInsight>>> {
  return api<CursorPage<NeighbourhoodInsight>>(
    `/housing/neighborhoods/insights?pendingOnly=true&limit=${limit}`
  );
}

export async function decideInsight(
  insightId: string,
  action: string,
  note?: string
): Promise<ApiResult<unknown>> {
  return api(`/housing/neighborhoods/insights/${insightId}/decide`, {
    method: 'POST',
    body: { action, note: note || null },
  });
}

/**
 * Signs a neighbourhood profile off for publication.
 *
 * <p>
 * Profiles are written by staff and land unapproved, so this is the second pair
 * of eyes rather than a judgement on a member's work.
 * </p>
 */
export async function approveNeighbourhood(areaId: string): Promise<ApiResult<unknown>> {
  return api(`/housing/neighborhoods/${areaId}/approve`, { method: 'POST' });
}

export interface NeighbourhoodSummary {
  areaId: string;
  name: string;
  slug: string;
  countryCode: string;
  cityName: string | null;
  description: string | null;
  listingCount: number;
  insightCount: number;
  isApproved: boolean;
  /** 0 to 1. How much of the profile somebody has actually written. */
  completeness: number;
}

export interface NeighbourhoodDashboard {
  totalProfiles: number;
  approvedProfiles: number;
  /** Profiles past the deployment's review interval. */
  needingReview: number;
  /** Places with homes listed in them and nothing written about them. */
  emptyProfilesWithListings: number;
  pendingInsights: number;
  mostActive: NeighbourhoodSummary[];
  leastComplete: NeighbourhoodSummary[];
}

/**
 * What is unwritten, unreviewed and waiting.
 *
 * <p>
 * Typed rather than returned as <code>unknown</code> and cast at the page: a cast
 * asserts a shape instead of describing one, so the day the platform renames a
 * field the page renders blanks and the compiler says nothing.
 * </p>
 */
export async function neighbourhoodDashboard(): Promise<ApiResult<NeighbourhoodDashboard>> {
  return api<NeighbourhoodDashboard>('/housing/neighborhoods/dashboard');
}
