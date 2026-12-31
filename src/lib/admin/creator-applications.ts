import 'server-only';

import { api, type ApiResult } from './api';
import type { CreatorDecision } from './creator-decisions';

/**
 * Creators who asked to be verified and wait for a reviewer.
 *
 * <p>
 * The creator programme decides this, and not Trust, so it is on neither the
 * verification queue nor the appeals queue: an appeal here stays with the
 * application it is about.
 * </p>
 */

/** The most the platform gives in one answer. There is no second page to ask for. */
export const CREATOR_QUEUE_LIMIT = 100;

/**
 * The parts of the Creator module's <code>CreatorVerificationReviewResponse</code>
 * that the console reads.
 *
 * <p>
 * Left out: where the app sends the creator to meet a requirement, their picture,
 * and the status of a piece of evidence, which nothing on the platform ever sets.
 * </p>
 */
export interface CreatorApplication {
  applicationId: string;
  /** Submitted, UnderReview or AppealPending. */
  state: string;
  /** For an appeal, the day of the appeal. */
  waitingSince: string | null;
  submittedAt: string | null;
  reviewStartedAt: string | null;
  creator: {
    userId: string;
    displayName: string;
    handle: string | null;
    bio: string | null;
    countryCode: string | null;
    status: string;
    categories: string[];
    expertise: string[];
    joinedAt: string;
  };
  /** As they are now, and not as they were when the application was sent. */
  requirements: {
    key: string;
    label: string;
    isMet: boolean;
    /** Both only on a requirement that counts something. */
    current: number | null;
    target: number | null;
  }[];
  /** A label each. There is no file behind it. */
  evidence: { evidenceId: string; label: string; uploadedAt: string }[];
  /** What a reviewer asked for last time, if one did. */
  informationRequests: { text: string; requestedAt: string }[];
  respondByAt: string | null;
  note: string | null;
  /** These two only on an appeal. */
  refusalReason: string | null;
  appealReason: string | null;
  /** False on the reader's own application, and on an appeal against the reader's own refusal. */
  canDecide: boolean;
  cannotDecideReason: string | null;
}

/** What waits, the longest first. All three states when none is named. */
export async function creatorApplications(
  state?: string
): Promise<ApiResult<CreatorApplication[]>> {
  const query = new URLSearchParams({
    take: String(CREATOR_QUEUE_LIMIT),
    ...(state ? { state } : {}),
  });

  return api<CreatorApplication[]>(`/creators/verification/review?${query}`);
}

/** The platform answers with the application as its creator now sees it. Only this much is read. */
export async function sendCreatorDecision(
  applicationId: string,
  decision: {
    action: CreatorDecision;
    reason?: string;
    informationRequested?: string[];
    respondBy?: string;
  }
): Promise<ApiResult<{ canAppeal: boolean }>> {
  return api<{ canAppeal: boolean }>(`/creators/verification/${applicationId}/decide`, {
    method: 'POST',
    body: decision,
  });
}
