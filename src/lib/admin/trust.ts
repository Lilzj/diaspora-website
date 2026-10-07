import 'server-only';

import { api, type ApiResult } from './api';
import { API_BASE_URL } from './config';

/**
 * The verification review surface, as the platform actually exposes it.
 *
 * <p>
 * Every field and every enum value here was read from the Trust module's own
 * contracts. The strings matter: the platform parses a decision it does not
 * recognise as "needs more information", which is the only reversible outcome —
 * so a typo in this file would quietly turn approvals into requests for more
 * documents rather than failing loudly.
 * </p>
 */

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface VerificationQueueItem {
  verificationId: string;
  userId: string;
  type: string;
  status: string;
  submittedAt: string;
  reviewDueAt: string | null;
  isOverdue: boolean;
  assignedReviewerId: string | null;
  documentCount: number;
  targetCountry: string | null;
  /** The submitter's trust tier, so a reviewer can weigh the claim. */
  submitterTier: string | null;
  submitterViolationCount: number;
}

/**
 * `VerificationType` — all ten, and what each one is a claim about.
 *
 * The first cut of this list held four, read from a truncated view of the enum,
 * so a reviewer could not filter to proof of address or to the diaspora
 * eligibility check at all — the two that most need a person.
 */
export const VERIFICATION_TYPES = [
  { value: 'Diaspora', label: 'Diaspora eligibility', blurb: 'Nationality differs from country of residence — the core check.' },
  { value: 'Identity', label: 'Identity', blurb: 'Government ID plus a biometric selfie match.' },
  { value: 'Residence', label: 'Proof of address', blurb: 'An address, distinct from country-level residency.' },
  { value: 'Country', label: 'Country residency', blurb: 'Residency in a specific country community.' },
  { value: 'Professional', label: 'Professional', blurb: 'A professional credential or employment.' },
  { value: 'Business', label: 'Business', blurb: 'Business registration.' },
  { value: 'Organization', label: 'Organisation', blurb: "A community organisation's legitimacy." },
  { value: 'Embassy', label: 'Embassy', blurb: 'An embassy or consulate endorsement.' },
  { value: 'Phone', label: 'Phone', blurb: 'Phone possession. Owned by Identity, mirrored here.' },
  { value: 'Email', label: 'Email', blurb: 'Email possession. Owned by Identity, mirrored here.' },
] as const;

/**
 * `VerificationStatus`. The first four are what a queue item waits as; the rest
 * are outcomes, kept so a reviewer can look back at what was decided.
 */
export const VERIFICATION_STATUSES = [
  'Submitted',
  'Pending',
  'UnderReview',
  'NeedMoreInfo',
  'UnderInvestigation',
  'Approved',
  'PartiallyApproved',
  'Rejected',
  'Expired',
  'Revoked',
  'Appealed',
  'ReverificationRequired',
] as const;

/** The statuses that mean somebody still has to do something. */
export const OPEN_STATUSES = [
  'Submitted',
  'Pending',
  'UnderReview',
  'NeedMoreInfo',
  'UnderInvestigation',
  'Appealed',
  'ReverificationRequired',
] as const;

/** `ReviewDecision`. Anything the platform cannot parse becomes NeedMoreInfo. */
export const REVIEW_DECISIONS = [
  'Approve',
  'PartiallyApprove',
  'Reject',
  'NeedMoreInfo',
  'Escalate',
  'Revoke',
] as const;

/** `VerificationRejectionReason`. Required wording when a decision is Reject. */
export const REJECTION_REASONS = [
  'INVALID_DOCUMENT',
  'EXPIRED_DOCUMENT',
  'MISMATCHED_NATIONALITY',
  'ADDITIONAL_DOCS_NEEDED',
  'ILLEGIBLE_DOCUMENT',
  'FACE_MATCH_FAILED',
  'RESIDENCE_NOT_ESTABLISHED',
  'NOT_DIASPORA_ELIGIBLE',
  'SUSPECTED_FRAUD',
  'DUPLICATE_SUBMISSION',
] as const;

/** Rejection codes are shouted constants on the wire; people read words. */
export function rejectionLabel(code: string): string {
  return code
    .toLowerCase()
    .split('_')
    .join(' ')
    .replace(/^./, (first) => first.toUpperCase());
}

export interface QueueFilters {
  type?: string;
  status?: string;
  assignedTo?: string;
  overdueOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function verificationQueue(
  filters: QueueFilters = {}
): Promise<ApiResult<PagedResult<VerificationQueueItem>>> {
  const query = new URLSearchParams();
  if (filters.type) query.set('type', filters.type);
  if (filters.status) query.set('status', filters.status);
  if (filters.assignedTo) query.set('assignedTo', filters.assignedTo);
  if (filters.overdueOnly) query.set('overdueOnly', 'true');
  query.set('page', String(filters.page ?? 1));
  query.set('pageSize', String(filters.pageSize ?? 25));

  return api<PagedResult<VerificationQueueItem>>(`/trust/verifications/queue?${query}`);
}

/**
 * `VerificationDocumentResponse`, field for field. The previous declaration read
 * `type` and `mediaId`, neither of which the platform sends, so every document
 * rendered as "Document" and its number, country, dates and file were never shown.
 */
export interface VerificationDocument {
  documentId: string;
  documentType: string;
  status: string;
  /** Signed, valid for ten minutes. Null when the file cannot be served. */
  documentUrl: string | null;
  originalFileName: string | null;
  sizeInBytes: number;
  documentNumber: string | null;
  issuingCountry: string | null;
  issuedOn: string | null;
  expiresOn: string | null;
  version: number;
  reviewComment: string | null;
  uploadedAt: string;
}

export interface VerificationDetail {
  verification: {
    verificationId: string;
    userId: string;
    type: string;
    status: string;
    submittedAt: string;
    reviewedAt: string | null;
    rejectionReasonCode: string | null;
    rejectionReasonDetails: string | null;
    nationality: string | null;
    residenceCountry: string | null;
    targetCountry: string | null;
    arrivalDate: string | null;
    expertiseAreas: string[];
    documentCount: number;
  };
  documents: VerificationDocument[];
  /** Staff only. Null when the name cannot be resolved. */
  memberName?: string | null;
  /** Staff only. Signed, valid for ten minutes; null when no selfie was taken. */
  selfieUrl?: string | null;
}

/**
 * Makes a platform link loadable from the browser.
 *
 * <p>
 * The platform returns media links relative to its own origin unless it is told
 * a public base URL, and the console runs on a different one. The link carries
 * its own signature, so the browser can load it without the console's session.
 * </p>
 */
export function platformLink(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  return `${new URL(API_BASE_URL).origin}${url.startsWith('/') ? '' : '/'}${url}`;
}

export async function verification(id: string): Promise<ApiResult<VerificationDetail>> {
  return api<VerificationDetail>(`/trust/verifications/${id}`);
}

/** Takes an item for review, or puts it back. */
export async function assignVerification(
  id: string,
  release = false
): Promise<ApiResult<unknown>> {
  return api(`/trust/verifications/${id}/assign${release ? '?release=true' : ''}`, {
    method: 'POST',
  });
}

export interface ReviewInput {
  decision: string;
  rejectionReason?: string;
  details?: string;
  notes?: string;
}

export async function reviewVerification(
  id: string,
  input: ReviewInput
): Promise<ApiResult<unknown>> {
  return api(`/trust/verifications/${id}/review`, {
    method: 'POST',
    body: {
      decision: input.decision,
      rejectionReason: input.rejectionReason || null,
      details: input.details || null,
      notes: input.notes || null,
    },
  });
}

// ── Appeals ─────────────────────────────────────────────────────────────────

/**
 * A member contesting a decision.
 *
 * <p>
 * The platform's own note on this route is worth carrying over: the review used
 * to compare the decision against the literals "Approve" and "Escalate" and let
 * everything else fall through to "not upheld", so a typo silently declined
 * somebody's appeal and answered 200. The console sends only the three values
 * the platform names.
 * </p>
 */
export interface Appeal {
  appealId: string;
  type: string;
  targetId: string;
  reason: string;
  status: string;
  explanation: string | null;
  isCorrectionRequest: boolean;
  evidenceCount: number;
  createdAt: string;
  resolvedAt: string | null;
}

/** `AppealType` — what is being contested. */
export const APPEAL_TYPES = ['Verification', 'Content', 'Suspension', 'Publishing'] as const;

/** `AppealStatus`. The first three are open; the rest are outcomes. */
export const APPEAL_STATUSES = [
  'Pending',
  'UnderReview',
  'Escalated',
  'Approved',
  'Rejected',
  'Withdrawn',
] as const;

/** The only three the review route accepts. */
export const APPEAL_DECISIONS = ['Approve', 'Reject', 'Escalate'] as const;

/**
 * Finishes an approval that never reached the member's standing.
 *
 * An approval is two writes and only one of them is the status. Anything that
 * marks a request approved outside the review route leaves the member holding an
 * approved verification that granted them nothing — no tier, no badge, no points.
 * The platform's first Admin was bootstrapped that way, in SQL, because there was
 * no staff account to approve anything and no route to make one.
 *
 * It decides nothing: a request that is not already approved is refused, and a
 * second run is refused rather than paying the award twice.
 */
export async function reapplyVerificationOutcome(id: string): Promise<ApiResult<unknown>> {
  return api(`/trust/verifications/${id}/reapply-outcome`, { method: 'POST' });
}

export async function appealQueue(filters: {
  status?: string;
  type?: string;
  page?: number;
}): Promise<ApiResult<PagedResult<Appeal>>> {
  const query = new URLSearchParams();
  if (filters.status) query.set('status', filters.status);
  if (filters.type) query.set('type', filters.type);
  query.set('page', String(filters.page ?? 1));
  query.set('pageSize', '25');

  return api<PagedResult<Appeal>>(`/trust/appeals/queue?${query}`);
}

/** Decides an appeal. The explanation is required — it is what the member reads. */
export async function reviewAppeal(
  appealId: string,
  decision: string,
  explanation: string
): Promise<ApiResult<unknown>> {
  return api(`/trust/appeals/${appealId}/review`, {
    method: 'POST',
    body: { decision, explanation },
  });
}

// ── The cross-cutting triage queue ──────────────────────────────────────────

/**
 * Trust's own moderation queue, across every kind of content on the platform.
 *
 * <p>
 * <b>Not the same queue as any of the per-vertical ones.</b> Housing, marketplace,
 * guides, jobs and community each have their own list of reports about their own
 * things. This is the platform-wide triage view: one item per piece of content
 * whatever it is, carrying a priority, a due time, an automated pre-screen and
 * the author's violation history — the things you need to decide what to look at
 * next rather than what to do about one report.
 * </p>
 *
 * <p>
 * It is gated on <code>trust:moderate</code>, which the console already held. The
 * narrower <code>trust:queue:manage</code> the platform also declares gates
 * nothing at all; the capability it names is reached through this.
 * </p>
 */
export interface AiReview {
  status: string;
  /** snake_case labels — "spam", "hate_speech". */
  categories?: string[];
  score?: number | null;
}

export interface TriageItem {
  itemId: string;
  /** Guide, CommunityUpdate, Comment, Listing, Profile, Organization. */
  contentType: string;
  contentId: string;
  title: string | null;
  authorId: string;
  /** The author's reputation level, so a moderator can weigh the item. */
  authorLevel: string | null;
  authorViolationCount: number;
  aiReview: AiReview | null;
  reportCount: number;
  status: string;
  /** Low, Normal, High, Urgent. */
  priority: string;
  assignedModeratorId: string | null;
  dueAt: string | null;
  isOverdue: boolean;
  createdAt: string;
}

export const TRIAGE_PRIORITIES = ['Urgent', 'High', 'Normal', 'Low'] as const;

/** `ModerationActionType`. Escalate is the one that does not decide anything. */
export const TRIAGE_ACTIONS = [
  { value: 'Approve', blurb: 'Leave it up. The reports are answered.' },
  { value: 'Reject', blurb: 'The reports are upheld. It comes down.' },
  { value: 'Hide', blurb: 'Out of view without deleting it.' },
  { value: 'Suspend', blurb: 'Down, and barred from coming back.' },
  { value: 'Restore', blurb: 'Put it back.' },
  { value: 'Archive', blurb: 'Close the case and file it.' },
  { value: 'Escalate', blurb: 'Not yours to decide. Send it up.' },
] as const;

export async function triageQueue(
  filters: { overdueOnly?: boolean; minimumPriority?: string } = {}
): Promise<ApiResult<PagedResult<TriageItem>>> {
  const query = new URLSearchParams({ pageSize: '50' });
  if (filters.overdueOnly) query.set('overdueOnly', 'true');
  if (filters.minimumPriority) query.set('minimumPriority', filters.minimumPriority);

  return api<PagedResult<TriageItem>>(`/trust/moderation/queue?${query}`);
}

/** Takes a queue item, or releases it. */
export async function assignTriageItem(
  itemId: string,
  release = false
): Promise<ApiResult<unknown>> {
  return api(`/trust/moderation/queue/${itemId}/assign?release=${release}`, { method: 'POST' });
}

export async function decideTriageItem(
  itemId: string,
  action: string,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/trust/moderation/queue/${itemId}/decision`, {
    method: 'POST',
    body: { action, reason: reason || null },
  });
}
