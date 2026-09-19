/**
 * Diaspora — "For people who…".
 *
 * The section that lets a visitor recognise themselves. Each card names a
 * situation rather than a job title, and links to the part of the site that
 * actually answers it.
 */

import type { FeatureCategoryId } from './features';

export interface Audience {
  id: string;
  /** First person, as the visitor would say it. */
  title: string;
  /** The promise, in four words or fewer where possible. */
  promise: string;
  description: string;
  /** Where the card goes. */
  href: string;
  /** Feature categories most relevant to this person. */
  categories: FeatureCategoryId[];
  /** The audience label used in the feature catalogue. */
  featureAudience: string;
}

export const AUDIENCES: Audience[] = [
  {
    id: 'newcomer',
    title: 'I’m new here',
    promise: 'Find your footing.',
    description:
      'A room, a phone contract, a doctor, which office to go to and what to bring. Start with the guides written by people who arrived before you, then find the rest nearby.',
    href: '/features#knowledge',
    categories: ['knowledge', 'settle', 'place'],
    featureAudience: 'Newcomers',
  },
  {
    id: 'jobseeker',
    title: 'I’m looking for work',
    promise: 'Discover opportunities.',
    description:
      'Roles posted into your community, filtered by contract type, distance and whether sponsorship is on the table. Employers you can look up before you apply.',
    href: '/features#work',
    categories: ['work'],
    featureAudience: 'Jobseekers',
  },
  {
    id: 'renter',
    title: 'I need somewhere to live',
    promise: 'Explore housing.',
    description:
      'Rooms and flats near where you actually need to be, with lifestyle matching and host profiles you can read before you message anyone.',
    href: '/features#settle',
    categories: ['settle', 'place'],
    featureAudience: 'Renters',
  },
  {
    id: 'business',
    title: 'I run a business',
    promise: 'Reach your community.',
    description:
      'A profile people can find, a place to list what you offer, and promotion that puts you in front of the community around you rather than the whole internet.',
    href: '/features#businesses',
    categories: ['trade', 'grow'],
    featureAudience: 'Business owners',
  },
  {
    id: 'provider',
    title: 'I provide services',
    promise: 'Build your presence.',
    description:
      'Word of mouth, but searchable. A provider profile with reviews and reputation that keeps working after the conversation ends.',
    href: '/features#businesses',
    categories: ['trade', 'trust'],
    featureAudience: 'Service providers',
  },
  {
    id: 'creator',
    title: 'I’m a creator',
    promise: 'Share knowledge and grow.',
    description:
      'Publish the guide you wish had existed when you arrived. See how many people it reached, and build standing from the contribution.',
    href: '/features#creators',
    categories: ['knowledge', 'grow'],
    featureAudience: 'Creators',
  },
  {
    id: 'organisation',
    title: 'I run an organisation',
    promise: 'Bring your community together.',
    description:
      'A profile people can follow, events they can find, announcements that reach them, and the tools to manage members and volunteers.',
    href: '/features#organizations',
    categories: ['community', 'grow'],
    featureAudience: 'Organisation leaders',
  },
  {
    id: 'helper',
    title: 'I want to help people',
    promise: 'Contribute and participate.',
    description:
      'Answer the question you have answered fifteen times in a group chat, once, permanently. Volunteer, moderate, run an event, write a guide.',
    href: '/community',
    categories: ['knowledge', 'community'],
    featureAudience: 'Contributors',
  },
];

export function audienceById(id: string): Audience | undefined {
  return AUDIENCES.find((audience) => audience.id === id);
}
