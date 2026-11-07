import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Reports about events and the organizations that hold them.
 *
 * <p>
 * The one queue where upholding a report can mean merging rather than punishing:
 * four committee members posting the same festival is a duplicate, not abuse, and
 * the platform resolves it by naming the listing that survives.
 * </p>
 */

export interface CommunityLifeReport {
  reportId: string;
  subjectType: string;
  subjectId: string;
  reason: string;
  detail: string | null;
  status: string;
  resolutionNote: string | null;
  mergedIntoSubjectId: string | null;
  reportedByUserId: string | null;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ReportPage {
  items: CommunityLifeReport[];
  nextCursor: string | null;
  hasMore: boolean;
}

export const SUBJECT_TYPES = ['Event', 'Organization'] as const;

/**
 * The queue.
 *
 * <p>
 * Unfiltered it answers with what is open and what is under review — the
 * platform's own default, and the right one: a queue led by decisions already
 * made buries the ones still waiting.
 * </p>
 */
export async function communityLifeReports(subjectType?: string): Promise<ApiResult<ReportPage>> {
  const query = new URLSearchParams({ limit: '25' });
  if (subjectType) query.set('subjectType', subjectType);

  return api<ReportPage>(`/community-life/reports?${query}`);
}

/**
 * The Trust content type for a report's subject: `event` or `organization`.
 * Null for a subject no Trust case can decide.
 */
export function subjectCaseType(subjectType: string): string | null {
  switch (subjectType.toLowerCase()) {
    case 'event':
      return 'event';
    case 'organization':
      return 'organization';
    default:
      return null;
  }
}

// Resolving a report — upheld, dismissed or merged as a duplicate — and setting
// the subject's state were one route of this module until 7 Nov 2026. An event or
// an organization is now decided only on its Trust case, which carries the
// decision out and closes these reports.
