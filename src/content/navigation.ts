/**
 * Diaspora — site navigation.
 *
 * ── Three items, and why ─────────────────────────────────────────────────────
 *
 * The site began with six primary destinations plus audience pages for
 * creators, organisations and businesses. That is a navigation a visitor has to
 * read rather than glance at, and it split one argument across nine pages.
 *
 * It is now three: what it does, who it is for and what it believes, and why it
 * exists. The audience-specific material did not disappear — it lives inside
 * `/features` as sections, reachable by anchor — and trust and safety lives
 * inside `/community`, next to the values it enforces.
 */

export interface NavLink {
  label: string;
  href: string;
  /** Shown in the mobile drawer under the label. */
  description?: string;
}

export const PRIMARY_NAV: NavLink[] = [
  {
    label: 'Features',
    href: '/features',
    description: 'Everything the platform does, and who it is for',
  },
  {
    label: 'Community',
    href: '/community',
    description: 'What we believe, and how we keep people safe',
  },
  {
    label: 'About',
    href: '/about',
    description: 'Why Diaspora exists',
  },
];

/** Extra destinations that appear in the mobile drawer but not the desktop bar. */
export const SECONDARY_NAV: NavLink[] = [
  {
    label: 'Community guidelines',
    href: '/community-guidelines',
    description: 'The rules, in plain language',
  },
];

export interface FooterColumn {
  title: string;
  links: NavLink[];
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Platform',
    links: [
      { label: 'Everything it does', href: '/features' },
      { label: 'How it works', href: '/features#how-it-works' },
      { label: 'For creators', href: '/features#creators' },
      { label: 'For organisations', href: '/features#organizations' },
      { label: 'For businesses', href: '/features#businesses' },
      { label: 'Download', href: '/download' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'What we believe', href: '/community' },
      { label: 'Trust & Safety', href: '/community#trust' },
      { label: 'Community guidelines', href: '/community-guidelines' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'About Diaspora', href: '/about' },
      { label: 'Our mission', href: '/about#mission' },
      { label: 'Our vision', href: '/about#vision' },
    ],
  },
];
