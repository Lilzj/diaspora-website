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

/** How a report is closed. Duplicate is a merge, not a punishment. */
export const COMMUNITY_LIFE_OUTCOMES = [
  { value: 'Upheld', blurb: 'The complaint was right.' },
  { value: 'Dismissed', blurb: 'Looked at, and nothing was wrong.' },
  { value: 'Duplicate', blurb: 'The same thing, already posted. Name the one that survives.' },
] as const;

/**
 * What to do to the subject, in the platform's words.
 *
 * <p>
 * These are the states the subject ends in, not the verbs for reaching them: the
 * platform parses the field as a moderation state, so <code>Hide</code> and
 * <code>Suspend</code> are not words it knows. It refuses them outright — but it
 * did not always, and a console sending the wrong one was told its decision had
 * been recorded while the page stayed up.
 * </p>
 */
export const COMMUNITY_LIFE_ACTIONS = [
  { value: '', blurb: 'Close the report and leave the subject alone.' },
  { value: 'Clear', blurb: 'Nothing wrong with it. Back into discovery.' },
  { value: 'Hidden', blurb: 'Out of discovery. The owner can still see and fix it.' },
  { value: 'Suspended', blurb: 'Out, and barred from being posted again.' },
] as const;

export async function resolveCommunityLifeReport(input: {
  reportId: string;
  outcome: string;
  note?: string;
  action?: string;
  mergedIntoSubjectId?: string;
}): Promise<ApiResult<unknown>> {
  return api(`/community-life/reports/${input.reportId}/resolution`, {
    method: 'POST',
    body: {
      outcome: input.outcome,
      note: input.note || null,
      action: input.action || null,
      mergedIntoSubjectId: input.mergedIntoSubjectId || null,
    },
  });
}
