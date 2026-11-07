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

// Resolving a report and hiding, unhiding or flagging an advert were routes of
// this module until 7 Nov 2026. An advert is now decided only on its Trust case
// (content type `job`), which carries the decision out and closes these reports.
