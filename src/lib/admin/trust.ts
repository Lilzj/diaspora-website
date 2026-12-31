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
  /** When the member last sent what a reviewer had asked for. Null for a check that has not come back. */
  answeredAt?: string | null;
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
  'NAME_NOT_ACCEPTED',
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

/** `VerificationReviewResponse`: one step in the history of a check, with who took it and what they wrote. */
export interface VerificationStep {
  reviewId: string;
  /** The reviewer, or the name of the rule. Null when the reviewer's name is gone. */
  decidedBy: string | null;
  fromStatus: string;
  toStatus: string;
  /** ManualReview, AutomaticApproval, AutomaticRejection or RoutedToReview. */
  decisionMode: string;
  notes: string | null;
  decidedAt: string;
}

/** The member sending what a reviewer had asked for. Nothing else moves a check this way. */
export function isAnswer(step: VerificationStep): boolean {
  return step.fromStatus === 'NeedMoreInfo' && step.toStatus === 'Pending';
}

/** The outcome of an appeal, which the platform files as a review with this name. */
const isAppealOutcome = (step: VerificationStep): boolean => step.decidedBy === 'appeal-outcome';

/** What a step did, by the status it led to. */
const STEPS: Record<string, string> = {
  NeedMoreInfo: 'asked for more',
  Approved: 'approved it',
  PartiallyApproved: 'approved part of it',
  Rejected: 'rejected it',
  UnderInvestigation: 'escalated it',
  Revoked: 'revoked it',
  Expired: 'let it lapse',
  ReverificationRequired: 'asked for a new check',
};

/** Who took a step, and what it did. */
export function stepTitle(step: VerificationStep): string {
  if (isAnswer(step)) return 'The member answered';
  if (isAppealOutcome(step)) {
    return `The appeal was ${step.toStatus === 'Approved' ? 'upheld' : 'not upheld'}`;
  }

  const who = step.decisionMode === 'ManualReview' ? (step.decidedBy ?? 'A reviewer') : 'The platform';
  return `${who} ${STEPS[step.toStatus] ?? `moved it to ${step.toStatus}`}`;
}

/** How the platform begins the note for the team, in a step that also has what the member was told. */
const TEAM_NOTE = '\n\nNote for the team: ';

/**
 * The two texts that a step can have: what the member was told or wrote, and the reviewer's note for the team.
 *
 * <p>
 * An answer is never divided. It is in the member's own words, and they could write that line too.
 * </p>
 */
export function stepTexts(step: VerificationStep): { words: string | null; teamNote: string | null } {
  // Nothing that a reviewer writes with these two reaches the member, so all of it is for the team.
  if (
    ['Approved', 'UnderInvestigation'].includes(step.toStatus) &&
    step.decisionMode === 'ManualReview' &&
    !isAppealOutcome(step)
  ) {
    return { words: null, teamNote: step.notes };
  }

  const at = isAnswer(step) ? -1 : (step.notes?.indexOf(TEAM_NOTE) ?? -1);

  return step.notes === null || at < 0
    ? { words: step.notes, teamNote: null }
    : { words: step.notes.slice(0, at), teamNote: step.notes.slice(at + TEAM_NOTE.length) };
}

/** `PageProofResponse`: who or what is behind a page, by the check that proved it. */
export interface PageProof {
  verificationId: string;
  /** `Identity` for a page run by a person, and `Business` for one run by a business. */
  type: string;
  /** The name it was approved under. Null when it was approved before names were kept. */
  name?: string | null;
  approvedAt: string;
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
    /** What the check is about when it is not about the member, such as `HousingListing`. */
    subjectType?: string | null;
    /** Which one: the page's identifier. */
    subjectId?: string | null;
    /**
     * The name that is being checked: the one the page shows, or on an identity check what the member was called when
     * they sent it. An approval speaks for this name only. Not there on a check from before names were kept.
     */
    subjectName?: string | null;
  };
  /** The newest first. One that a later one replaced is still here, as `Superseded`. */
  documents: VerificationDocument[];
  /** The oldest first. */
  reviews: VerificationStep[];
  /** Staff only. What the member wrote when they asked for the check. */
  supportingNotes?: string | null;
  /** Staff only. What is known about the page, as one text. `subjectDetailsOf` divides it. */
  subjectDetails?: string | null;
  /** What proves a claim of this kind, in the words that whoever asked was given. */
  whatProvesIt?: string | null;
  /** Staff only. Null when the name cannot be resolved. On an identity check, the name they sent it under. */
  memberName?: string | null;
  /** Staff only. What the member is called now, when they changed their name after they sent an identity check. */
  memberNameNow?: string | null;
  /** Staff only. On a check of the name on a page, the check that stands behind the page. Null when none stands. */
  provenBy?: PageProof | null;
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
  /** What is contested. For a `Verification` it is the check's id. */
  targetId: string;
  reason: string;
  status: string;
  /**
   * The answer, once there is one. Until then it holds the words the member reads
   * while they wait, so it is never empty, and no sign that anybody has answered.
   */
  explanation: string | null;
  isCorrectionRequest: boolean;
  /** How many files came with it. It can be more than the platform can open. */
  evidenceCount: number;
  createdAt: string;
  resolvedAt: string | null;
}

/** `AppealReviewResponse`: one step in the history of an appeal, with who took it and what they wrote. */
export interface AppealReview {
  reviewId: string;
  reviewerId: string | null;
  fromStatus: string;
  toStatus: string;
  notes: string | null;
  reviewedAt: string;
}

export interface AppealDetail {
  appeal: Appeal;
  /** The oldest first. */
  reviews: AppealReview[];
  /**
   * A link to each file, in the order they were added. Signed, valid for ten
   * minutes. A file that was deleted has none, nor has an attachment that was only
   * ever the name of a file. Missing altogether from a platform that cannot open
   * the files for staff yet (before backend #203).
   */
  evidenceUrls?: string[];
}

/** `AppealType` — what is being contested. */
export const APPEAL_TYPES = [
  { value: 'Verification', label: 'Verification' },
  { value: 'Content', label: 'Content' },
  { value: 'Suspension', label: 'Suspension' },
  { value: 'Publishing', label: 'Publishing' },
  { value: 'RewardHold', label: 'Points on hold' },
  { value: 'Money', label: 'Wallet or refund' },
] as const;

export function appealTypeLabel(type: string): string {
  return APPEAL_TYPES.find(({ value }) => value === type)?.label ?? type;
}

/** `AppealStatus`. The first three are open; the rest are outcomes. */
export const APPEAL_STATUSES = [
  'Pending',
  'UnderReview',
  'Escalated',
  'Approved',
  'Rejected',
  'Withdrawn',
] as const;

/** Whether somebody still has to answer it. */
export function isOpenAppeal(appeal: Appeal): boolean {
  return ['Pending', 'UnderReview', 'Escalated'].includes(appeal.status);
}

/** Whether staff answered it. A member can withdraw one too, and that closes it with no answer. */
export function isAnsweredAppeal(appeal: Appeal): boolean {
  return ['Approved', 'Rejected'].includes(appeal.status);
}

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

/**
 * One appeal, with its history and a link to each file that came with it.
 *
 * <p>
 * <b>For a reviewer who opens it, and never to fill a list.</b> The platform
 * records each time staff read an appeal, and makes new links every time.
 * </p>
 */
export async function appealDetail(id: string): Promise<ApiResult<AppealDetail>> {
  return api<AppealDetail>(`/trust/appeals/${encodeURIComponent(id)}`);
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

// ── Moderation cases ────────────────────────────────────────────────────────

/**
 * Trust's moderation cases: the one place staff decide on members' content.
 *
 * <p>
 * <b>Since 7 Nov 2026 there is nowhere else.</b> Housing, marketplace, guides,
 * jobs, events, providers and community each kept a route of their own for
 * hiding, removing or resolving, and every one of them is gone: a report in any
 * module reaches a case here, and a decision on the case is carried out by the
 * module in the same transaction. The module queues that remain are views.
 * </p>
 *
 * <p>
 * A decision carries an outcome, a reason code and a note of at least ten
 * characters that the owner reads. A removal is a <b>proposal</b> until a second
 * member of staff confirms it; an emergency hide and a case staff opened with no
 * report are checked by a second member of staff too. The platform refuses the
 * same person doing both halves, and the console shows its refusal as it is.
 * </p>
 *
 * <p>
 * Field names are <code>ModerationQueueItemResponse</code>'s, in the backend's
 * <code>src/Diaspora.Modules.Trust/Contracts/V1/Responses/TrustResponses.cs</code>.
 * </p>
 */
export interface AiReview {
  /** Clean, Flagged. */
  status: string;
  /** snake_case labels — "spam", "hate_speech". */
  flags: string[];
  /** 0–1. */
  confidence: number;
  processedAt: string;
}

/** A report on a case: the reason and the words, never the reporter. */
export interface CaseReport {
  reasonCode: string;
  /** The reason as the module's report form named it. */
  moduleReason: string;
  detail: string | null;
  module: string;
  filedAt: string;
}

export interface CaseDecision {
  actionId: string;
  /** Null when the platform acted — the automatic hide on many serious reports. */
  moderatorId: string | null;
  /** Decision, Proposal, Confirmation, Overruled or System. */
  kind: string | null;
  outcome: string | null;
  reasonCode: string | null;
  contentType: string;
  contentId: string;
  actionType: string;
  /** The note. */
  reason: string | null;
  previousStatus: string;
  newStatus: string;
  createdAt: string;
}

export interface TriageItem {
  itemId: string;
  /** The older, coarse kind: Guide, CommunityUpdate, Comment, Listing, Profile, Organization. */
  contentType: string;
  contentId: string;
  title: string | null;
  authorId: string;
  /** The author's reputation level, so a moderator can weigh the item. Null on a single case. */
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

  // ── The case (7 Nov 2026) ──
  /** The module's content type: job, housing-listing, guide, and so on. */
  targetType: string | null;
  area: string | null;
  reasonCode: string | null;
  /** The platform's own words for the reason, as the owner reads it. */
  reasonLabel: string | null;
  staffInitiated: boolean;
  /** Why a member of staff opened it, in their words. */
  openingNote: string | null;
  /** What has been done to the content so far. Null until somebody decides. */
  currentOutcome: string | null;
  /** None, EmergencyHide, StaffInitiated or RemovalProposal. */
  secondReview: string;
  secondReviewDueAt: string | null;
  /** Who must not do the second review. */
  firstDeciderId: string | null;
  proposedReasonCode: string | null;
  proposedNote: string | null;
  appealDeadline: string | null;
  reviewRequestedAt: string | null;
  hiddenAutomatically: boolean;
  /** Whether a moderator may decide it now. */
  awaitsDecision: boolean;
  reports: CaseReport[];
  decisions: CaseDecision[];
}

export const TRIAGE_PRIORITIES = ['Urgent', 'High', 'Normal', 'Low'] as const;

export async function triageQueue(
  filters: {
    overdueOnly?: boolean;
    minimumPriority?: string;
    /** A module content type: job, housing-listing, guide… */
    targetType?: string;
    /** Only cases waiting for a second member of staff. */
    awaitingSecondReview?: boolean;
  } = {}
): Promise<ApiResult<PagedResult<TriageItem>>> {
  const query = new URLSearchParams({ pageSize: '50' });
  if (filters.overdueOnly) query.set('overdueOnly', 'true');
  if (filters.minimumPriority) query.set('minimumPriority', filters.minimumPriority);
  if (filters.targetType) query.set('targetType', filters.targetType);
  if (filters.awaitingSecondReview) query.set('awaitingSecondReview', 'true');

  return api<PagedResult<TriageItem>>(`/trust/moderation/queue?${query}`);
}

/** One case in full: its reports, without reporters, and every decision on it. */
export async function moderationCase(itemId: string): Promise<ApiResult<TriageItem>> {
  return api<TriageItem>(`/trust/moderation/cases/${encodeURIComponent(itemId)}`);
}

/**
 * The latest case about a piece of content — open or closed. 404 when there has
 * never been one.
 */
export async function findModerationCase(
  contentType: string,
  contentId: string
): Promise<ApiResult<TriageItem>> {
  const query = new URLSearchParams({ contentType, contentId });

  return api<TriageItem>(`/trust/moderation/cases?${query}`);
}

/** The platform's refusal when a case is already open for the content. */
export const CASE_ALREADY_OPEN = 'trust.case.already-open';

/**
 * Staff open a case with no report, because staff do find scams first. It changes
 * nothing about the content: it lists the case, and a second member of staff
 * checks it within seven days.
 */
export async function openModerationCase(input: {
  contentType: string;
  contentId: string;
  reasonCode: string;
  note: string;
}): Promise<ApiResult<TriageItem>> {
  return api<TriageItem>('/trust/moderation/cases', {
    method: 'POST',
    body: {
      contentType: input.contentType,
      contentId: input.contentId,
      reasonCode: input.reasonCode,
      note: input.note,
    },
  });
}

/** Takes a case, or releases it. The platform takes a decision only from whoever holds it. */
export async function assignTriageItem(
  itemId: string,
  release = false
): Promise<ApiResult<TriageItem>> {
  return api<TriageItem>(`/trust/moderation/queue/${itemId}/assign?release=${release}`, {
    method: 'POST',
  });
}

/**
 * Decides a case. <code>Remove</code> does not remove: it is recorded as a
 * proposal, the content is hidden pending review meanwhile, and a second member
 * of staff confirms it.
 */
export async function decideTriageItem(
  itemId: string,
  input: { outcome: string; reasonCode: string; note: string }
): Promise<ApiResult<TriageItem>> {
  return api<TriageItem>(`/trust/moderation/queue/${itemId}/decision`, {
    method: 'POST',
    body: { outcome: input.outcome, reasonCode: input.reasonCode, note: input.note },
  });
}

/**
 * A second member of staff confirms or overrules the first one's decision: a
 * proposed removal, an emergency hide, or a case staff opened. <code>instead</code>
 * applies only to declining a removal — HidePendingReview, NoAction or Restore.
 */
export async function secondReviewTriageItem(
  itemId: string,
  input: { confirm: boolean; instead?: string; note: string }
): Promise<ApiResult<TriageItem>> {
  return api<TriageItem>(`/trust/moderation/queue/${itemId}/second-review`, {
    method: 'POST',
    body: { confirm: input.confirm, instead: input.instead || null, note: input.note },
  });
}
