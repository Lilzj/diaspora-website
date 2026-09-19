/**
 * Diaspora — brand voice, mission, vision and the story the site tells.
 *
 * Kept as data rather than JSX so the wording can be refined without touching a
 * component, and so the same sentence is never maintained in two places.
 */

export const BRAND = {
  name: 'Diaspora',
  /** Used in <title> suffixes and structured data. */
  legalName: 'Diaspora',
  tagline: 'Find your people. Find opportunities. Feel at home.',
  /** One sentence. The answer to "what is this?" for someone who has never heard of it. */
  shortDescription:
    'Diaspora is a mobile platform for people living away from where they call home — bringing together the people, opportunities, services, knowledge and communities that make life abroad easier to navigate.',
  /** The social-preview description. Under 200 characters. */
  metaDescription:
    'Diaspora brings together the people, opportunities, services and community knowledge that make life abroad easier to navigate. Housing, jobs, marketplace, events and guides in one app.',
} as const;

export const MISSION = {
  statement:
    'To make life away from home easier to navigate, by connecting the people, opportunities and knowledge that already exist inside diaspora communities.',
  supporting: [
    'Everything a person needs when they move somewhere new already exists. It is just scattered — across group chats, across word of mouth, across a dozen sites that were never built with them in mind.',
    'Diaspora is an attempt to put it in one place, and to make the people who already know the way easy to find.',
  ],
} as const;

export const VISION = {
  statement:
    'A connected digital ecosystem for diaspora communities around the world — where arriving somewhere new does not mean starting from nothing.',
  supporting: [
    'We are building this one community at a time. A platform for people who live away from home only works if the people in it are real, nearby and willing to help — so depth in a place matters far more to us than a map with pins everywhere.',
    'What that grows into is a place where the knowledge a community accumulates stops disappearing into old group chats, and starts compounding for everyone who comes next.',
  ],
} as const;

/**
 * The emotional centre of the brand. Used on the homepage and /about.
 */
export const STORY = {
  headline: 'Living abroad changes your address. It does not have to change your sense of belonging.',
  paragraphs: [
    'Moving somewhere new is a strange kind of arithmetic. You gain a city, a job, maybe a language. You lose the thing you never had to think about before: knowing who to ask.',
    'Back home, finding a room, a plumber, a job, a doctor who understands you — most of that ran on people. Someone knew someone. You did not need a platform for it, because you had a community.',
    'Abroad, that network has to be rebuilt from zero, usually by the people with the least time and the least margin for error. And the knowledge that would make it easier already exists: somebody in your city solved the exact problem you are stuck on eighteen months ago.',
    'Diaspora exists to close that gap. Not to replace community, but to make it findable.',
  ],
} as const;

/**
 * The seven principles the platform is built on. Rendered on /community and
 * summarised on the homepage.
 */
export interface Principle {
  id: string;
  title: string;
  summary: string;
  detail: string;
}

export const PRINCIPLES: Principle[] = [
  {
    id: 'belonging',
    title: 'Belonging',
    summary: 'Wherever you live, you should still have a place that feels like home.',
    detail:
      'Diaspora is organised around where you actually are and where you are from — your city, your neighbourhood, your community. Not a global feed you scroll past, but a place that recognises you.',
  },
  {
    id: 'community',
    title: 'Community',
    summary: 'We become stronger when we help one another.',
    detail:
      'Almost everything useful on Diaspora was put there by another member: a guide, a listing, an event, an answer. The platform is the room. The community is what happens in it.',
  },
  {
    id: 'opportunity',
    title: 'Opportunity',
    summary: 'Communities create opportunities for one another.',
    detail:
      'A job posted by someone who understands your situation. A room let by a landlord who has met people like you before. Opportunity travels through networks, and this is one.',
  },
  {
    id: 'trust',
    title: 'Trust',
    summary: 'People should be able to discover each other with greater confidence.',
    detail:
      'Verification, reputation and reporting exist so that the person on the other side of a listing is less of an unknown. They do not make risk disappear. They give you more to go on.',
  },
  {
    id: 'knowledge',
    title: 'Knowledge',
    summary: 'What someone learns today can help the person arriving tomorrow.',
    detail:
      'The hardest parts of settling in are usually solved problems — solved privately, by someone who then moved on. Guides turn that into something the next person can find.',
  },
  {
    id: 'safety',
    title: 'Safety',
    summary: 'A community platform has to protect its people.',
    detail:
      'Clear rules, real reporting, moderation, privacy controls over what you share and how precisely your location appears. Newcomers are a group people try to take advantage of, and we design accordingly.',
  },
  {
    id: 'participation',
    title: 'Participation',
    summary: 'Diaspora is not something you only consume.',
    detail:
      'Write a guide. Post a role. Answer a question. Run an event. Every member can be a contributor, and the platform is built to make contribution worth the effort.',
  },
];
