/**
 * Why staff act on somebody's content or account: the platform's one list (7 Nov 2026).
 *
 * <p>
 * <b>Mirrored, not fetched.</b> The platform has no route that lists these, so the
 * codes, the owner-facing labels and the emergency flags are copied here from
 * <code>src/Diaspora.Contracts/Moderation/V1/ModerationReasonCode.cs</code> in the
 * backend (<code>ModerationReasonCode</code>, <code>ModerationReasons.Label</code>,
 * <code>ModerationReasons.IsEmergency</code>). Change that file and this one
 * together. A code the platform does not know is refused, never defaulted, so a
 * drift here is a refusal a moderator can read rather than a wrong decision.
 * </p>
 *
 * <p>
 * <code>label</code> is the platform's own text, completing "it was found to be
 * …" — what the owner reads. <code>name</code> is the console's short name for
 * the picker.
 * </p>
 */
export const MODERATION_REASONS = [
  { code: 'FalseOrMisleading', name: 'False or misleading', label: 'false or misleading', emergency: true },
  { code: 'FraudOrScam', name: 'Fraud or scam', label: 'a fraud or scam', emergency: false },
  { code: 'AsksForFees', name: 'Asks for fees', label: 'asking people to pay up front', emergency: true },
  { code: 'ProhibitedItem', name: 'Prohibited item', label: 'offering something not allowed on Diaspora', emergency: false },
  { code: 'OffensiveOrHarassment', name: 'Offensive or harassing', label: 'offensive or harassing', emergency: false },
  { code: 'Discriminatory', name: 'Discriminatory', label: 'discriminatory', emergency: false },
  { code: 'Spam', name: 'Spam', label: 'spam', emergency: false },
  { code: 'Duplicate', name: 'Duplicate', label: 'a duplicate', emergency: false },
  { code: 'Impersonation', name: 'Impersonation', label: 'impersonating a person or organisation', emergency: true },
  { code: 'ChildSafety', name: 'Child safety', label: "a risk to a child's safety", emergency: true },
  { code: 'ViolenceOrThreats', name: 'Violence or threats', label: 'violent or threatening', emergency: true },
  { code: 'Copyright', name: 'Copyright', label: "using someone else's work without permission", emergency: false },
  { code: 'PersonalData', name: 'Personal data', label: "sharing someone's personal information", emergency: false },
  { code: 'Other', name: 'Other', label: "against Diaspora's rules", emergency: false },
] as const;

export type ModerationReasonCode = (typeof MODERATION_REASONS)[number]['code'];

export function isReasonCode(value: string): value is ModerationReasonCode {
  return MODERATION_REASONS.some((reason) => reason.code === value);
}

/** The console's short name for a code, or the code itself when it is not one we know. */
export function reasonName(code: string | null | undefined): string {
  if (!code) return '—';
  return MODERATION_REASONS.find((reason) => reason.code === code)?.name ?? code;
}

/** The emergency reasons, by name, for the sentence that explains them. */
export const EMERGENCY_REASON_NAMES = MODERATION_REASONS.filter((reason) => reason.emergency)
  .map((reason) => reason.name.toLowerCase())
  .join(', ');

/** The shortest note the platform accepts on a decision. "spam" is not an explanation. */
export const MINIMUM_NOTE_LENGTH = 10;

/** `ModerationOutcome` — the four things a decision on a case can be. */
export const MODERATION_OUTCOMES = ['NoAction', 'HidePendingReview', 'Remove', 'Restore'] as const;

export type ModerationOutcome = (typeof MODERATION_OUTCOMES)[number];

export function isOutcome(value: string): value is ModerationOutcome {
  return (MODERATION_OUTCOMES as readonly string[]).includes(value);
}

export const OUTCOME_NAMES: Record<string, string> = {
  NoAction: 'No action',
  HidePendingReview: 'Hidden pending review',
  Remove: 'Removed',
  Restore: 'Restored',
};

export function outcomeName(outcome: string | null | undefined): string {
  if (!outcome) return 'Not decided';
  return OUTCOME_NAMES[outcome] ?? outcome;
}

/**
 * `ModerationContentTypes` — the content a Trust case can be about, one per module
 * target the platform registers. Copied from
 * <code>src/Diaspora.Contracts/Moderation/V1/ModerationPolicy.cs</code>.
 */
export const CASE_CONTENT_TYPES = [
  { value: 'job', label: 'Job advert' },
  { value: 'provider', label: 'Provider' },
  { value: 'marketplace-listing', label: 'Marketplace listing' },
  { value: 'housing-listing', label: 'Home listing' },
  { value: 'guide', label: 'Guide' },
  { value: 'community-post', label: 'Community post' },
  { value: 'community-comment', label: 'Community comment' },
  { value: 'event', label: 'Event' },
  { value: 'organization', label: 'Organisation' },
  { value: 'fundraiser', label: 'Fundraiser' },
  { value: 'media', label: 'Media' },
] as const;

export function isCaseContentType(value: string): boolean {
  return CASE_CONTENT_TYPES.some((entry) => entry.value === value);
}

export function contentTypeLabel(value: string | null | undefined): string {
  if (!value) return 'Content';
  return CASE_CONTENT_TYPES.find((entry) => entry.value === value)?.label ?? value;
}

/**
 * The Trust content type behind a Community report's content type, as the platform
 * maps it (<code>CommunityModerationReasons.ContentTypeFor</code>). Null for the kinds
 * no module moderates — a poll, a member, a message, a notice — which no Trust case
 * can decide.
 */
export function communityCaseType(contentType: string): string | null {
  switch (contentType.toLowerCase()) {
    case 'post':
      return 'community-post';
    case 'comment':
      return 'community-comment';
    case 'guide':
      return 'guide';
    case 'listing':
      return 'provider';
    case 'job':
      return 'job';
    case 'housing':
      return 'housing-listing';
    case 'marketplace':
      return 'marketplace-listing';
    case 'event':
      return 'event';
    case 'organization':
      return 'organization';
    default:
      return null;
  }
}

/** `SecondReviewKind`, in words. */
export const SECOND_REVIEW_NAMES: Record<string, string> = {
  None: 'None',
  EmergencyHide: 'Emergency hide to check',
  StaffInitiated: 'Staff-opened case to check',
  RemovalProposal: 'Removal to confirm',
};
