import { holdsAny, type PermissionKey } from './permissions';

/**
 * The console's navigation, as data.
 *
 * <p>
 * Each entry names the permissions that make it useful, and a section a staff
 * member cannot work is not drawn for them. A Moderator and an Admin therefore
 * see different consoles without either of them seeing a door that will not open.
 * </p>
 */
export interface NavItem {
  href: string;
  label: string;
  /** One line, shown on the dashboard card. */
  blurb: string;
  needs: readonly PermissionKey[];
  /**
   * Roles it needs as well, for the platform's few role-gated routes (opening a
   * community is the Admin or SuperAdmin role, not a permission). Absent means any.
   */
  roles?: readonly string[];
}

export interface NavSection {
  title: string;
  items: readonly NavItem[];
}

export const NAV: readonly NavSection[] = [
  {
    title: 'People',
    items: [
      {
        href: '/admin/verifications',
        label: 'Verification',
        blurb: 'Review the submissions waiting for a decision, and the appeals against one.',
        needs: ['reviewVerification', 'reviewAppeal'],
      },
      {
        href: '/admin/appeals',
        label: 'Appeals',
        blurb: 'Members contesting a verification, a removal, a suspension or a refusal to publish.',
        needs: ['reviewAppeal'],
      },
      {
        href: '/admin/creator-applications',
        label: 'Creator applications',
        blurb: 'Creators asking to be verified, and appeals against a refusal. The longest waiting first.',
        needs: ['reviewCreatorApplications'],
      },
      {
        href: '/admin/members',
        label: 'Members',
        blurb: 'Find an account, read its history, reinstate or sign it out, and propose a suspension or closure.',
        needs: ['readAnyUser', 'suspendUser', 'reinstateUser', 'disableUser'],
      },
      {
        // Listing needs identity:users:read; confirming also needs the action's own
        // permission, which the platform checks and the page shows as its refusal.
        href: '/admin/account-actions',
        label: 'Account actions',
        blurb: 'Suspensions, closures and Admin grants waiting for a second member of staff to confirm.',
        needs: ['readAnyUser'],
      },
    ],
  },
  {
    // Where something arrives and somebody decides. Every entry here is a
    // queue with a person waiting at the other end of it.
    title: 'Moderation',
    items: [
      {
        href: '/admin/triage',
        label: 'Triage',
        blurb: 'Every case about members’ content, priority first. Where it is decided, and where a removal is confirmed.',
        needs: ['trustModerate'],
      },
      {
        href: '/admin/reports',
        label: 'Community',
        blurb: 'Reported posts and comments, grouped by what they are about.',
        needs: ['communityModerationRead', 'communityModerate'],
      },
      {
        href: '/admin/communities',
        label: 'New communities',
        blurb: 'Communities members have started, waiting for Diaspora to open them. Administrators only.',
        needs: ['communityProgrammeRead'],
        roles: ['Admin', 'SuperAdmin'],
      },
      {
        href: '/admin/housing',
        label: 'Homes',
        blurb: 'Reports about rental listings, scams first.',
        needs: ['housingModerate'],
      },
      {
        href: '/admin/marketplace',
        label: 'Marketplace',
        blurb: 'Reports about things members are selling.',
        needs: ['marketplaceModerate'],
      },
      {
        href: '/admin/jobs',
        label: 'Jobs',
        blurb: 'Reports about job adverts. The ones about money come first.',
        needs: ['jobsModerate'],
      },
      {
        href: '/admin/guides',
        label: 'Guides',
        blurb: 'Guides flagged or hidden, and the trail that explains why.',
        needs: ['guidesModerate'],
      },
      {
        href: '/admin/events',
        label: 'Events',
        blurb: 'Reports about events and the organizations behind them.',
        needs: ['communityLifeModerate'],
      },
      {
        href: '/admin/insights',
        label: 'Insights',
        blurb: "What members wrote about their neighbourhood, waiting to be let through.",
        needs: ['insightModerate'],
      },
      {
        href: '/admin/neighbourhoods',
        label: 'Neighbourhoods',
        blurb: 'Profiles waiting to be signed off, and the places members find empty.',
        needs: ['neighbourhoodManage'],
      },
      {
        href: '/admin/notices',
        label: 'Official notices',
        blurb: 'Did that authority really issue this? Confirm the source, or send it back.',
        needs: ['verifyNotices'],
      },
      {
        href: '/admin/media',
        label: 'Quarantine',
        blurb: 'Files a scanner refused. Each one is an upload that never appeared.',
        needs: ['mediaAdminister'],
      },
    ],
  },
  {
    // What the platform publishes in its own name. Nothing arrives here; these
    // are maintained. Filed apart from the queues because a full inbox and a
    // stale country page are not the same kind of work, and sixteen entries
    // under one heading made the console a list to search rather than read.
    title: 'Reference',
    items: [
      {
        href: '/admin/countries',
        label: 'Country pages',
        blurb: 'Where a member lands when they pick where they are going.',
        needs: ['manageKnowledgeDirectory'],
      },
      {
        href: '/admin/paths',
        label: 'Learning paths',
        blurb: 'What somebody is walked through when they arrive somewhere new.',
        needs: ['manageLearningPaths'],
      },
      {
        href: '/admin/directories',
        label: 'Directories',
        blurb: 'Embassies and visa advice — where a member turns up, and what we said the rules were.',
        needs: ['manageIntelligenceDirectory', 'manageVisas'],
      },
      {
        href: '/admin/authorities',
        label: 'Issuing authorities',
        blurb: 'The bodies notices are attributed to. Nothing publishes in an unconfirmed name.',
        needs: ['manageAuthorities'],
      },
      {
        href: '/admin/providers',
        label: 'Providers',
        blurb: 'Businesses members are sent to. Fill the carousel, and open a provider’s Trust case.',
        needs: ['providersAdminister'],
      },
    ],
  },
  {
    title: 'Money',
    items: [
      {
        href: '/admin/refunds',
        label: 'Refunds',
        blurb: 'Members asking for their money back. Approving pays it back immediately.',
        needs: ['paymentsManageAny'],
      },
      {
        href: '/admin/money',
        label: 'Money rules',
        blurb: 'What this deployment can do with money, and the versioned rules it does it under.',
        needs: ['policiesReadFinancial'],
      },
      {
        href: '/admin/advertising',
        label: 'Advertising',
        blurb: 'Campaigns waiting to be approved or rejected.',
        needs: ['advertisingRead'],
      },
    ],
  },
  {
    title: 'Messages',
    items: [
      {
        href: '/admin/notifications',
        label: 'Notifications',
        blurb: 'Whether messages are arriving, and what they say when they do.',
        needs: ['templatesRead', 'notificationAnalyticsRead'],
      },
    ],
  },
  {
    title: 'Platform',
    items: [
      {
        href: '/admin/featured',
        label: 'Featured',
        blurb: 'Everything the platform is putting in front of people, in its own name.',
        needs: ['featureGuides', 'providersAdminister'],
      },
      {
        href: '/admin/catalogues',
        label: 'Catalogues',
        blurb: 'The shelves everything is filed into. A change reaches every listing on the shelf.',
        needs: ['marketplaceCategoriesManage', 'guideCategoriesManage'],
      },
      {
        href: '/admin/ranking',
        label: 'Ranking',
        blurb: 'What the platform decides to show people, and the rules that stop it.',
        needs: ['strategiesRead', 'policiesRead'],
      },
      {
        href: '/admin/operations',
        label: 'Operations',
        blurb: 'Health, workers, feature flags and the message outbox.',
        needs: ['operationsRead', 'outboxRead'],
      },
      {
        href: '/admin/audit',
        label: 'Audit trail',
        blurb: 'Who did what, to what, and the reason they gave. Administrators only.',
        needs: ['auditRead'],
      },
    ],
  },
] as const;

/** The sections this session can actually work, with their empty sections dropped. */
export function navFor(permissions: readonly string[], role?: string | null): NavSection[] {
  const held = (role ?? '').toLowerCase();
  const hasRole = (item: NavItem) =>
    !item.roles || item.roles.some((entry) => entry.toLowerCase() === held);

  return NAV.map((section) => ({
    ...section,
    items: section.items.filter((item: NavItem) => holdsAny(permissions, item.needs) && hasRole(item)),
  })).filter((section) => section.items.length > 0);
}
