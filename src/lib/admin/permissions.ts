/**
 * The permissions the platform gates staff work behind.
 *
 * <p>
 * Read from the backend's own permission contributors rather than invented here:
 * each constant is the string the API checks, so a console page that names the
 * wrong one is a build-time typo rather than a silent 403 in production.
 * </p>
 *
 * <p>
 * <b>These drive what the console offers, never what it is allowed to do.</b>
 * The API is the only authority: every route re-checks the caller's permission,
 * and a console that showed a button it should not would produce a refusal, not
 * an action. Hiding what somebody cannot do is a courtesy to them, not a control.
 * </p>
 */
export const PERMISSIONS = {
  // ── Members ───────────────────────────────────────────────────────────
  readAnyUser: 'identity:users:read',
  suspendUser: 'identity:users:suspend',
  reinstateUser: 'identity:users:reinstate',
  disableUser: 'identity:users:disable',
  revokeAnySession: 'identity:sessions:revoke-any',
  readAnySecurityEvents: 'identity:security-events:read-any',
  assignRoles: 'identity:roles:assign',
  republishMemberFacts: 'identity:users:republish-facts',

  // ── Trust: verification, appeals, the moderation queue ────────────────
  reviewVerification: 'trust:verification:review',
  reviewAppeal: 'trust:appeal:review',
  trustModerate: 'trust:moderate',
  manageQueue: 'trust:queue:manage',
  manageBadges: 'trust:badge:manage',

  // ── The creator programme's own check, which is not one of Trust's ────
  reviewCreatorApplications: 'creator:verification:review',

  // ── Reports and content moderation, per module ────────────────────────
  communityModerationRead: 'community:moderation:read',
  communityModerate: 'community:moderate',
  // Members hold this too. The review queue for new communities adds a role on top: see
  // `roles` in nav.ts, and the platform's own Admin/SuperAdmin check on the route.
  communityProgrammeRead: 'communities:programme:read',
  housingModerate: 'housing:moderate',
  marketplaceModerate: 'marketplace:moderate',
  guidesModerate: 'guides:moderate',
  jobsModerate: 'jobs:moderate',
  insightModerate: 'housing:insight:moderate',
  neighbourhoodManage: 'housing:neighborhood:manage',
  verifyNotices: 'guides:intelligence:notices:verify',
  manageNotices: 'guides:intelligence:notices:manage',
  publishNotices: 'guides:intelligence:notices:publish',
  manageAuthorities: 'guides:intelligence:authorities:manage',
  manageIntelligenceCatalogue: 'guides:intelligence:catalogue:manage',
  manageIntelligenceDirectory: 'guides:intelligence:directory:manage',
  manageVisas: 'guides:intelligence:visas:manage',
  manageKnowledgeDirectory: 'guides:knowledge:directory:manage',
  manageKnowledgeCategories: 'guides:knowledge:categories:manage',
  manageLearningPaths: 'guides:knowledge:paths:manage',
  curateKnowledge: 'guides:knowledge:curate',
  featureGuides: 'guides:feature',
  communityLifeModerate: 'community-life:moderate',
  conversationsModerate: 'conversations:moderate',
  mediaAdminister: 'media:administer',
  mediaManageProcessing: 'media:processing:manage',

  // ── What the platform says, and how it lands ──────────────────────────
  templatesRead: 'notifications.templates:read',
  templatesManage: 'notifications.templates:manage',
  templatesPublish: 'notifications.templates:publish',
  deliveryRead: 'notifications.delivery:read',
  deliveryRetry: 'notifications.delivery:retry',
  notificationAnalyticsRead: 'notifications.analytics:read',
  notificationCatalogManage: 'notifications.catalog:manage',

  // ── Businesses members are sent to ────────────────────────────────────
  providersAdminister: 'providers:administer',
  providersCatalogAdminister: 'providers:catalog:administer',

  // ── What the platform decides to show people ──────────────────────────
  strategiesRead: 'recommendations.strategies:read',
  strategiesManage: 'recommendations.strategies:manage',
  policiesRead: 'recommendations.policies:read',
  policiesManage: 'recommendations.policies:manage',
  recommendationAnalyticsRead: 'recommendations.analytics:read',

  // ── The shelves everything is filed into ──────────────────────────────
  marketplaceCategoriesManage: 'marketplace:categories:manage',
  guideCategoriesManage: 'guides:categories:manage',

  // ── Money ─────────────────────────────────────────────────────────────
  advertisingRead: 'financial:advertising:read',
  advertisingManage: 'financial:advertising:manage',
  financialReportingRead: 'financial:reporting:read',
  walletReadAny: 'financial:wallet:read:any',
  paymentsManageAny: 'financial:payments:manage:any',
  policiesReadFinancial: 'financial:policies:read',
  policiesManageFinancial: 'financial:policies:manage',
  walletManage: 'financial:wallet:manage',
  creditManage: 'financial:credit:manage',

  // ── Platform operations ───────────────────────────────────────────────
  operationsRead: 'platform:operations:read',
  operationsManage: 'platform:operations:manage',
  outboxRead: 'platform:outbox:read',
  outboxManage: 'platform:outbox:manage',
  auditRead: 'platform:audit:read',
} as const;

export type PermissionKey = keyof typeof PERMISSIONS;

/** Whether a session holds a permission. */
export function holds(permissions: readonly string[], key: PermissionKey): boolean {
  return permissions.includes(PERMISSIONS[key]);
}

/** Whether a session holds any of these permissions — what a nav section needs. */
export function holdsAny(permissions: readonly string[], keys: readonly PermissionKey[]): boolean {
  return keys.some((key) => holds(permissions, key));
}

/**
 * A staff session is one that can do at least one thing here.
 *
 * <p>
 * Deliberately not "has the Admin role": the platform grants work by permission,
 * and a Moderator holds most of what this console is for. Asking the question in
 * the platform's own terms means a role added later needs no change here.
 * </p>
 */
export const STAFF_PERMISSIONS: readonly PermissionKey[] = [
  'suspendUser',
  'readAnyUser',
  'reviewVerification',
  'reviewAppeal',
  'reviewCreatorApplications',
  'trustModerate',
  'communityModerationRead',
  'housingModerate',
  'marketplaceModerate',
  'guidesModerate',
  'jobsModerate',
  'communityLifeModerate',
  'advertisingRead',
  'financialReportingRead',
  'operationsRead',
  'outboxRead',
];

export function isStaff(permissions: readonly string[]): boolean {
  return holdsAny(permissions, STAFF_PERMISSIONS);
}
