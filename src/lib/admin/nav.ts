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
        href: '/admin/members',
        label: 'Members',
        // Deliberately not `readAnyUser`: that permission has no route, so gating
        // the page on it would hide the three actions that do work.
        blurb: 'Suspend an account, lift a suspension, or close one.',
        needs: ['suspendUser', 'reinstateUser', 'disableUser'],
      },
    ],
  },
  {
    title: 'Content',
    items: [
      {
        href: '/admin/reports',
        label: 'Reports',
        blurb: 'What members have reported, across community posts, homes, listings and guides.',
        needs: [
          'communityModerationRead',
          'housingModerate',
          'marketplaceModerate',
          'guidesModerate',
          'communityLifeModerate',
        ],
      },
    ],
  },
  {
    title: 'Money',
    items: [
      {
        href: '/admin/advertising',
        label: 'Advertising',
        blurb: 'Campaigns waiting to be approved or rejected.',
        needs: ['advertisingRead'],
      },
    ],
  },
  {
    title: 'Platform',
    items: [
      {
        href: '/admin/operations',
        label: 'Operations',
        blurb: 'Health, workers, feature flags and the message outbox.',
        needs: ['operationsRead', 'outboxRead'],
      },
    ],
  },
] as const;

/** The sections this session can actually work, with their empty sections dropped. */
export function navFor(permissions: readonly string[]): NavSection[] {
  return NAV.map((section) => ({
    ...section,
    items: section.items.filter((item) => holdsAny(permissions, item.needs)),
  })).filter((section) => section.items.length > 0);
}
