/**
 * Diaspora — the platform capability catalogue.
 *
 * One entry per capability the website advertises. This is the single structure
 * the feature pages, the homepage sections and the feature catalogue document
 * are all generated from, so adding a capability is one edit here rather than
 * an edit in four components.
 *
 * Everything described here is written in the present tense, as a capability
 * the member has. Copy that hedges — "finishing", "rolling out", "coming" —
 * does not belong in this file.
 */

import type { ScreenshotId } from './screenshots';

export type FeatureCategoryId =
  | 'settle'
  | 'work'
  | 'trade'
  | 'community'
  | 'knowledge'
  | 'connect'
  | 'place'
  | 'grow'
  | 'trust';

export interface FeatureCategory {
  id: FeatureCategoryId;
  /** Emoji used as a lightweight, non-essential visual marker. Never the only carrier of meaning. */
  icon: string;
  title: string;
  /** Real-life need, not internal module name. */
  need: string;
  summary: string;
}

export const FEATURE_CATEGORIES: FeatureCategory[] = [
  {
    id: 'settle',
    icon: '🏠',
    title: 'Find a place to live',
    need: 'Where am I going to live?',
    summary:
      'Rooms, flats and house-shares near where you actually need to be, with filters that account for how you live and who you would be living with.',
  },
  {
    id: 'work',
    icon: '💼',
    title: 'Find work and opportunities',
    need: 'How do I find work here?',
    summary:
      'Roles posted into your community, filtered by the things that decide whether a job is even possible for you.',
  },
  {
    id: 'trade',
    icon: '🛍️',
    title: 'Buy, sell and discover',
    need: 'Where do I get what I need?',
    summary:
      'A local marketplace and a directory of the people and businesses who provide services nearby.',
  },
  {
    id: 'community',
    icon: '🤝',
    title: 'Find your community',
    need: 'Who is around me?',
    summary:
      'Events, organisations, groups and the people running them — everything actually happening near you.',
  },
  {
    id: 'knowledge',
    icon: '📚',
    title: 'Learn how life works here',
    need: 'How does any of this work?',
    summary:
      'Guides written by people who have already done the thing you are trying to do.',
  },
  {
    id: 'connect',
    icon: '💬',
    title: 'Stay connected',
    need: 'How do I reach people?',
    summary:
      'Direct messaging, message requests and notifications that keep you close to what matters.',
  },
  {
    id: 'place',
    icon: '🗺️',
    title: 'Discover your surroundings',
    need: 'What is this neighbourhood like?',
    summary:
      'A map view over everything on the platform, plus neighbourhood and country pages that put a place in context.',
  },
  {
    id: 'grow',
    icon: '📈',
    title: 'Build and grow',
    need: 'How do I get seen?',
    summary:
      'Creator tools, promotion, a wallet and analytics for anyone building something inside their community.',
  },
  {
    id: 'trust',
    icon: '⭐',
    title: 'Build trust',
    need: 'Can I trust this person?',
    summary:
      'Verification, reputation, reviews and reporting, so a stranger is less of an unknown.',
  },
];

export interface Feature {
  slug: string;
  name: string;
  category: FeatureCategoryId;
  /** Benefit-led one-liner. Shown as the card headline. */
  headline: string;
  /** Two or three sentences. What it actually is, in a member's language. */
  description: string;
  /** Who this is for. Drives the /features filtering and the audience pages. */
  audience: string[];
  benefits: string[];
  screenshot?: ScreenshotId;
  /** The route inside the mobile app. Internal traceability, not rendered. */
  appRoute: string;
}

export const FEATURES: Feature[] = [
  // ── Settle ────────────────────────────────────────────────────────────────
  {
    slug: 'housing',
    name: 'Housing',
    category: 'settle',
    headline: 'Somewhere to live, found through people rather than luck.',
    description:
      'Browse rooms, apartments and house-shares near where you need to be. Filter by distance from your work or university, by budget, and by the lifestyle details that decide whether a share actually works — schedules, languages spoken, dietary preferences, habits. Every listing carries the host, and every host has a profile you can read before you message them.',
    audience: ['Newcomers', 'Renters', 'Landlords and hosts'],
    benefits: [
      'Search by distance from the place you actually travel to every day',
      'Lifestyle matching, so a house-share is not a coin toss',
      'Host profiles and verification marks before you make contact',
      'Enquire and apply from inside the app',
    ],
    screenshot: 'housing',
    appRoute: '/(tabs)/discover?tab=Housing',
  },
  {
    slug: 'list-a-property',
    name: 'Listing a property',
    category: 'settle',
    headline: 'Let a room to someone who will actually fit.',
    description:
      'Landlords and members with a spare room publish a listing with photos, terms, house rules and the lifestyle details that matter, then handle enquiries in one place instead of across three group chats.',
    audience: ['Landlords and hosts'],
    benefits: [
      'Publish a full listing from your phone',
      'Say what kind of household it is, up front',
      'Enquiries arrive in one inbox',
    ],
    appRoute: '/housing/create',
  },

  // ── Work ──────────────────────────────────────────────────────────────────
  {
    slug: 'jobs',
    name: 'Jobs',
    category: 'work',
    headline: 'Roles filtered by the things that decide whether you can take them.',
    description:
      'Find work posted into your community. Filter by contract type, by benefits that genuinely change the maths — visa sponsorship, accommodation — and by distance. Employers who have had their identity checked carry a verification mark in the list, so you can see who you are applying to.',
    audience: ['Jobseekers', 'Newcomers', 'Employers and recruiters'],
    benefits: [
      'Filter for visa sponsorship and other benefits that matter',
      'See which employers have been verified',
      'Apply with your profile and attach a CV',
      'Employer profiles you can read first',
    ],
    screenshot: 'jobs',
    appRoute: '/(tabs)/discover?tab=Jobs',
  },
  {
    slug: 'hiring',
    name: 'Hiring',
    category: 'work',
    headline: 'Reach people who are already looking, in your community.',
    description:
      'Post a role, describe it properly — including whether you can sponsor — and receive applications from members with profiles you can actually read. Your employer profile collects your roles in one place.',
    audience: ['Employers and recruiters', 'Business owners'],
    benefits: [
      'Post a role from your phone in a few minutes',
      'Applications with verified member profiles attached',
      'An employer profile that carries all of your roles',
    ],
    appRoute: '/job/create',
  },

  // ── Trade ─────────────────────────────────────────────────────────────────
  {
    slug: 'marketplace',
    name: 'Marketplace',
    category: 'trade',
    headline: 'Buy and sell with people who live near you.',
    description:
      'Furniture, electronics, household things, the whole business of setting up a life from nothing. Every listing states its condition and whether it is for sale, for rent, for swap or free. You can filter to sellers who have completed residency verification.',
    audience: ['Newcomers', 'Buyers and sellers', 'Everyone'],
    benefits: [
      'Sorted by proximity — collection is a real constraint',
      'Condition and intent visible before you tap',
      'Filter to verified sellers only',
      'Swaps and giveaways alongside sales',
    ],
    screenshot: 'marketplace',
    appRoute: '/(tabs)/discover?tab=Marketplace',
  },
  {
    slug: 'providers',
    name: 'Service providers',
    category: 'trade',
    headline: 'Find the plumber, the barber, the accountant — through your community.',
    description:
      'A directory of the people and businesses providing services nearby, with profiles, reviews and reputation. The kind of recommendation that used to only travel by word of mouth, in a form you can search.',
    audience: ['Everyone', 'Service providers', 'Business owners'],
    benefits: [
      'Provider profiles with reviews from members',
      'Search by service and by distance',
      'Build a presence that keeps working after the conversation ends',
    ],
    appRoute: '/provider/[id]',
  },

  // ── Community ─────────────────────────────────────────────────────────────
  {
    slug: 'community-life',
    name: 'Community Life',
    category: 'community',
    headline: 'There is more to a community than a feed.',
    description:
      'Community Life is the part of Diaspora that answers "what is actually happening near me". Events you can browse and save, a directory of the organisations running them, neighbourhood context, and the announcements those organisations put out.',
    audience: ['Everyone', 'Newcomers', 'Organisation leaders'],
    benefits: [
      'Events near you, in a calendar and a list',
      'A directory of community organisations you can follow',
      'Save what you are interested in and find it later',
      'Neighbourhood context alongside the listings',
    ],
    screenshot: 'community-life',
    appRoute: '/community-life',
  },
  {
    slug: 'events',
    name: 'Events',
    category: 'community',
    headline: 'Cultural gatherings, seminars, mixers, language swaps.',
    description:
      'Find and publish events. Anyone can create one — an organisation running a visa seminar, a group organising a language exchange, a member putting on a dinner. Details, location and attendance in one place.',
    audience: ['Everyone', 'Organisation leaders'],
    benefits: [
      'Browse by date, category and distance',
      'Publish an event from your phone',
      'See who is going',
    ],
    screenshot: 'events',
    appRoute: '/community-life/events',
  },
  {
    slug: 'organizations',
    name: 'Organisations',
    category: 'community',
    headline: 'A home for the groups that hold a community together.',
    description:
      'Community organisations, non-profits, clubs and hubs get a profile members can follow, a place to publish announcements, and the tools to run their events, their membership and their roles. Followers get updates in their home feed.',
    audience: ['Organisation leaders', 'Community leaders', 'Everyone'],
    benefits: [
      'A public profile people can find and follow',
      'Announcements that reach your members where they already are',
      'Events attached to the organisation running them',
      'Members, roles and permissions managed in one place',
      'A dashboard covering members, events and activity',
    ],
    screenshot: 'organizations',
    appRoute: '/community-life/org/[id]',
  },
  {
    slug: 'volunteering',
    name: 'Volunteering and polls',
    category: 'community',
    headline: 'Ask your community, and organise the people who want to help.',
    description:
      'Post volunteer opportunities, manage applicants and assignments, and log hours. Run a poll when a group needs to decide something together, and show your members the result.',
    audience: ['Organisation leaders', 'Community leaders'],
    benefits: [
      'Volunteer opportunities with applications and assignments',
      'Hours logged against the people who gave them',
      'Polls with results your members can see',
    ],
    appRoute: '/community-life/volunteer',
  },
  {
    slug: 'fundraising',
    name: 'Community fundraising',
    category: 'community',
    headline: 'Raise money for something your community needs.',
    description:
      'Organisations run fundraising campaigns with a target, updates and a transparent record of where the money went. Donations are handled through the same payment path as everything else on the platform.',
    audience: ['Organisation leaders', 'Community leaders'],
    benefits: [
      'Campaigns with targets, updates and transparency',
      'Donations members can make from their wallet',
      'A public record of what was raised and where it went',
    ],
    appRoute: '/community-life/campaign',
  },

  // ── Knowledge ─────────────────────────────────────────────────────────────
  {
    slug: 'guides',
    name: 'Guides and community knowledge',
    category: 'knowledge',
    headline: 'What you learned the hard way can make someone else’s journey easier.',
    description:
      'The knowledge hub is where members write down how things actually work here — registering with a doctor, opening an account, dealing with a landlord, which office to go to and what to bring. Guides are versioned, voted on as helpful, and attributed to the person who wrote them.',
    audience: ['Newcomers', 'Everyone', 'Creators'],
    benefits: [
      'Practical guides written by people who have done it',
      'Helpful votes surface what actually worked',
      'Version history, so a guide can be kept current',
      'A contributor directory — you can see who knows what',
    ],
    screenshot: 'guides',
    appRoute: '/(tabs)/knowledge/guides',
  },
  {
    slug: 'updates',
    name: 'Community updates',
    category: 'knowledge',
    headline: 'Things your community needs to know now.',
    description:
      'Short, time-sensitive posts — a change at an office, a scam going around, a disruption, something happening this week. Separate from guides because they age differently.',
    audience: ['Everyone'],
    benefits: ['Time-sensitive information kept apart from evergreen guides'],
    appRoute: '/(tabs)/knowledge/updates',
  },

  // ── Connect ───────────────────────────────────────────────────────────────
  {
    slug: 'messaging',
    name: 'Messaging',
    category: 'connect',
    headline: 'Talk to a seller, a landlord, an employer — without giving out your number.',
    description:
      'Direct messages with everyone you deal with on the platform, attached to the listing or role you are talking about. Message requests keep strangers from landing straight in your inbox, and blocking and reporting are one tap away.',
    audience: ['Everyone'],
    benefits: [
      'Contact people without handing over your phone number',
      'Message requests, so strangers do not arrive unfiltered',
      'Block, report and archive built in',
      'Shared media collected per conversation',
    ],
    screenshot: 'messaging',
    appRoute: '/(tabs)/messages',
  },
  {
    slug: 'notifications',
    name: 'Notifications',
    category: 'connect',
    headline: 'Told about what you asked to be told about.',
    description:
      'Per-category notification preferences covering messages, applications, community updates, verification and everything else. You choose what reaches you.',
    audience: ['Everyone'],
    benefits: ['Per-category control', 'An inbox you can go back through'],
    appRoute: '/notifications',
  },
  {
    slug: 'saved',
    name: 'Saved',
    category: 'connect',
    headline: 'Everything you were interested in, in one place.',
    description:
      'Save a job, a room, a listing, a guide, an event or an organisation and come back to it. Organised by category, because a shortlist of flats and a reading list are different things.',
    audience: ['Everyone'],
    benefits: ['One saved list across every part of the platform'],
    appRoute: '/saved',
  },

  // ── Place ─────────────────────────────────────────────────────────────────
  {
    slug: 'maps',
    name: 'Maps',
    category: 'place',
    headline: 'See where everything is, not just what it is.',
    description:
      'A map view over the whole platform — listings, rooms, jobs, events, organisations, guides and community alerts as places rather than rows in a list. Compare neighbourhoods, get directions, and understand a part of a city before you commit to living in it.',
    audience: ['Newcomers', 'Everyone', 'Renters'],
    benefits: [
      'Everything on the platform, shown spatially',
      'Neighbourhood pages with local context',
      'Compare two areas side by side',
      'Directions to anything you find',
    ],
    screenshot: 'maps',
    appRoute: '/map',
  },
  {
    slug: 'neighbourhoods',
    name: 'Neighbourhoods and countries',
    category: 'place',
    headline: 'Context for a place you have not lived in yet.',
    description:
      'Every neighbourhood and country on Diaspora has a page: what is listed there, which organisations operate there, what the community is saying about it.',
    audience: ['Newcomers', 'Everyone'],
    benefits: ['A page per place, built from what the community has put there'],
    appRoute: '/neighborhood/[id]',
  },
  {
    slug: 'discover',
    name: 'Discover and search',
    category: 'place',
    headline: 'One search across everything near you.',
    description:
      'Discover is the front door inside the app: jobs, housing, marketplace, providers and guides in one place, with a proximity radius you control from a few streets to a whole city. Search runs across all of it at once.',
    audience: ['Everyone'],
    benefits: [
      'One search across every kind of listing',
      'A radius you set, from 1 km to city-wide',
      'Switch neighbourhood to browse somewhere you are considering',
    ],
    screenshot: 'discover',
    appRoute: '/(tabs)/discover',
  },

  // ── Grow ──────────────────────────────────────────────────────────────────
  {
    slug: 'creator-studio',
    name: 'Creator Studio',
    category: 'grow',
    headline: 'Know something that could help someone else? Share it.',
    description:
      'Creator Studio is where members who contribute knowledge manage what they have published: drafts, guides, the impact they have had, and what to write next. It shows you how many people your work actually reached, and suggests the guide worth writing.',
    audience: ['Creators', 'Contributors'],
    benefits: [
      'Drafts and published work in one place',
      'See how many people your guides reached and helped',
      'Suggestions for what to write next',
      'A creator profile that collects your contribution',
    ],
    screenshot: 'creator-studio',
    appRoute: '/creator',
  },
  {
    slug: 'creator-growth',
    name: 'Creator standing, milestones and challenges',
    category: 'grow',
    headline: 'Contribution that is recognised, not just absorbed.',
    description:
      'Creator standing tracks the reach and helpfulness of what you publish. Milestones mark the points along the way, challenges are open briefs the community needs answered, and grants support work that would not otherwise get done. There is an Academy for learning to write a guide people can actually follow.',
    audience: ['Creators', 'Contributors'],
    benefits: [
      'Standing that reflects what you have contributed',
      'Milestones and open challenges',
      'Grants for work worth supporting',
      'Learning material for writing genuinely useful guides',
    ],
    appRoute: '/creator/milestones',
  },
  {
    slug: 'wallet',
    name: 'Wallet',
    category: 'grow',
    headline: 'Your money on the platform, in one place.',
    description:
      'The wallet holds your balance and the full record of what you have paid for and received: purchases, payments, receipts, statements, subscriptions and donations. Top it up, withdraw from it, give to a campaign, and hold the rewards you earn from contributing.',
    audience: ['Everyone', 'Creators', 'Business owners'],
    benefits: [
      'Balance, transactions and statements in one place',
      'Top up and withdraw',
      'Receipts for everything you pay for',
      'Give to community campaigns directly',
      'Rewards from contribution held alongside the rest',
    ],
    screenshot: 'wallet',
    appRoute: '/wallet',
  },
  {
    slug: 'grow',
    name: 'Grow',
    category: 'grow',
    headline: 'Get seen by the community you are already part of.',
    description:
      'Grow is the promotion side of the platform: put a listing, a role or an organisation in front of more of the people near you. Plans, featured placement, campaigns and the billing behind them, with the performance of each campaign visible rather than guessed at.',
    audience: ['Business owners', 'Service providers', 'Employers and recruiters', 'Creators'],
    benefits: [
      'Promote a listing, a role or a profile locally',
      'Plans and featured placement',
      'Campaign performance you can see',
      'Billing, invoices and entitlements in one place',
    ],
    screenshot: 'grow',
    appRoute: '/monetization',
  },
  {
    slug: 'analytics',
    name: 'Analytics',
    category: 'grow',
    headline: 'Understand whether what you are doing is working.',
    description:
      'For anyone building something on Diaspora — a creator, a provider, a business, an employer, a landlord, an organisation — analytics shows reach, engagement, activity and how it is changing. Written for people making decisions, not for people reading dashboards.',
    audience: [
      'Creators',
      'Business owners',
      'Service providers',
      'Employers and recruiters',
      'Organisation leaders',
    ],
    benefits: [
      'Reach and engagement for what you publish',
      'Per-role views: creator, provider, employer, seller, landlord, organisation',
      'Trends over a period you choose',
      'Saved reports and exports',
    ],
    screenshot: 'analytics',
    appRoute: '/analytics',
  },
  {
    slug: 'automation',
    name: 'Automations',
    category: 'grow',
    headline: 'Create helpful automations that take care of recurring tasks.',
    description:
      'Save a search and be told when something matches. Get a reminder before an event you said you would attend. Set up the small repeated things so you stop having to remember them.',
    audience: ['Everyone', 'Organisation leaders', 'Business owners'],
    benefits: [
      'Saved searches that notify you on a match',
      'Reminders tied to events and applications',
      'One place to manage all of it',
    ],
    appRoute: '/automation',
  },

  // ── Trust ─────────────────────────────────────────────────────────────────
  {
    slug: 'verification',
    name: 'Verification',
    category: 'trust',
    headline: 'Fewer unknowns on the other side of a listing.',
    description:
      'Members can verify their phone, their identity, their residency and their diaspora status. Each one is a separate check and each shows separately, so you can see exactly what has been confirmed about someone rather than a single undifferentiated badge.',
    audience: ['Everyone'],
    benefits: [
      'Separate phone, identity, residency and diaspora checks',
      'Filter listings to verified members',
      'You choose who can see what you have verified',
    ],
    screenshot: 'trust-center',
    appRoute: '/profile/trust-center',
  },
  {
    slug: 'reputation',
    name: 'Reputation and reviews',
    category: 'trust',
    headline: 'A record that follows people, in both directions.',
    description:
      'Reviews on providers and sellers, helpful votes on guides, and a reputation score built from real participation. Reputation is scoped per country, because someone well known in one community is a stranger in another and it would be misleading to pretend otherwise.',
    audience: ['Everyone', 'Service providers', 'Creators'],
    benefits: [
      'Reviews you can read before you commit',
      'Reputation earned from participation, not bought',
      'Scoped per community rather than pretending to be global',
    ],
    appRoute: '/profile/reputation',
  },
  {
    slug: 'safety',
    name: 'Reporting and moderation',
    category: 'trust',
    headline: 'A way to say something is wrong, and someone who acts on it.',
    description:
      'Report a listing, a message or a member. Block someone. Appeal a decision made about your own account. Community moderators handle a queue, and there is an audit log of actions taken on your account.',
    audience: ['Everyone', 'Community leaders'],
    benefits: [
      'Report and block from anywhere in the app',
      'A moderation queue with real people behind it',
      'Appeals, and an audit log of what happened to your account',
    ],
    appRoute: '/moderation/queue',
  },
  {
    slug: 'privacy',
    name: 'Privacy controls',
    category: 'trust',
    headline: 'You decide how visible you are.',
    description:
      'Choose who can see your verified documents, your phone number and how precisely your location is shown. Manage your devices and sessions, and see the security activity on your account.',
    audience: ['Everyone'],
    benefits: [
      'Location precision you control',
      'Per-field visibility for what you have verified',
      'Device and session management',
    ],
    appRoute: '/settings/privacy',
  },
];

export function featuresByCategory(category: FeatureCategoryId): Feature[] {
  return FEATURES.filter((feature) => feature.category === category);
}

export function featureBySlug(slug: string): Feature | undefined {
  return FEATURES.find((feature) => feature.slug === slug);
}

export function featuresForAudience(audience: string): Feature[] {
  return FEATURES.filter((feature) => feature.audience.includes(audience));
}

/** Features with a screenshot, in catalogue order. */
export function featuresWithScreenshots(): Feature[] {
  return FEATURES.filter((feature) => Boolean(feature.screenshot));
}
