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

/** What is unwritten, unreviewed and waiting. */
export async function neighbourhoodDashboard(): Promise<ApiResult<unknown>> {
  return api('/housing/neighborhoods/dashboard');
}
