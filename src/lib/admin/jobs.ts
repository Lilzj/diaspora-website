import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Reports about job adverts.
 *
 * <p>
 * The newest queue on the platform, and the one that should have existed first.
 * Jobs was the only vertical with no way to report anything: the permissions were
 * declared against no route and the posting aggregate carried a moderation trail
 * nothing could reach, so a member who found a fraudulent advert had nowhere to
 * say so.
 * </p>
 *
 * <p>
 * Two reasons flag an advert on the first report rather than waiting for a
 * second — <code>Scam</code> and <code>FeeRequested</code>. Recruitment fraud
 * takes from somebody who has just arrived, has no income yet and has nobody to
 * ask whether being charged for a visa is normal.
 * </p>
 */

export interface JobReport {
  reportId: string;
  postingId: string;
  postingTitle: string;
  employerId: string;
  employerName: string;
  reason: string;
  detail: string | null;
  status: string;
  /** Upheld reports against this employer, across every advert they have placed. */
  employerUpheldReports: number;
  totalReportsOnPosting: number;
  /** `Clear`, `Flagged` or `Hidden`. */
  postingModerationState: string;
  resolution: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

/** The reasons the platform accepts, in the order that matters. */
export const JOB_REPORT_REASONS = [
  { value: 'Scam', blurb: 'Not a real job. Collecting something and giving nothing.' },
  { value: 'FeeRequested', blurb: 'A candidate was asked to pay to be hired.' },
  { value: 'Discriminatory', blurb: 'Barring people by something that is not the work.' },
  { value: 'Misleading', blurb: 'The pay, the hours or the role are not as advertised.' },
  { value: 'AlreadyFilled', blurb: 'Still up, and the job has gone.' },
  { value: 'NotTheEmployer', blurb: 'Posted in the name of a company that did not post it.' },
  { value: 'Duplicate', blurb: 'The same opening, already advertised.' },
  { value: 'Offensive', blurb: 'Content that does not belong on the platform.' },
  { value: 'Other', blurb: 'Something else. The detail is the report.' },
] as const;

/** The two the platform flags on sight. Shown differently because they are different. */
export const FRAUD_REASONS: readonly string[] = ['Scam', 'FeeRequested'];

export async function jobReports(
  options: { openOnly?: boolean } = {}
): Promise<ApiResult<JobReport[]>> {
  const query = new URLSearchParams({
    openOnly: String(options.openOnly ?? true),
    // Sent explicitly rather than left to the server's default: a console whose
    // ordering is somebody else's default changes silently when that default does.
    fraudFirst: 'true',
    limit: '50',
  });

  return api<JobReport[]>(`/jobs/moderation/reports?${query}`);
}

/**
 * Closes a report — <b>and every other open report about the same advert</b>.
 *
 * <p>
 * Dismissing clears the flag the reports raised, so an advert looked at and found
 * to be nothing goes back into discovery instead of carrying a mark that quietly
 * penalises the employer.
 * </p>
 */
export async function resolveJobReport(
  reportId: string,
  upheld: boolean,
  resolution?: string,
  hidePosting = false
): Promise<ApiResult<unknown>> {
  return api(`/jobs/moderation/reports/${reportId}/resolve`, {
    method: 'POST',
    body: { upheld, resolution: resolution || null, hidePosting },
  });
}

/**
 * The verbs the posting aggregate exposes.
 *
 * <p>
 * Verbs, not states — unlike community life, which takes the state a subject ends
 * in. The two modules disagree and the console keeps them apart rather than
 * guessing, because a word the platform cannot read is refused.
 * </p>
 */
export const JOB_MODERATION_ACTIONS = [
  { value: 'Hide', blurb: 'Off every public surface, reversibly.' },
  { value: 'Unhide', blurb: 'Put it back exactly as it was.' },
  { value: 'Flag', blurb: 'Into the queue without taking it down.' },
  { value: 'Note', blurb: 'Adds to the trail and changes nothing.' },
] as const;

export async function moderateJobPosting(
  postingId: string,
  action: string,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/jobs/moderation/postings/${postingId}`, {
    method: 'POST',
    body: { action, reason: reason || null },
  });
}
