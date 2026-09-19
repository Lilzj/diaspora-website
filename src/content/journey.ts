/**
 * Diaspora — the problem, the turn, and how it works.
 *
 * The narrative spine of the homepage and /how-it-works. Kept here so the story
 * can be rewritten without touching a component.
 */

import { BRAND } from './brand';
import type { ScreenshotId } from './screenshots';

/**
 * The problem section. Questions first, in the voice somebody actually uses in
 * their own head — then the observation about where the answers currently live.
 */
export const PROBLEM = {
  eyebrow: 'The problem',
  headline: 'Life abroad is full of questions.',
  questions: [
    'Where am I going to live?',
    'Who can I actually trust?',
    'Where do I find work?',
    'Who fixes this, and what should it cost?',
    'What is happening in my community?',
    'Who can help me with this form?',
    'How does any of this work here?',
    'How do I stop feeling like a stranger?',
  ],
  turn: {
    headline:
      'The answers exist. They are just scattered across places that were never meant to hold them.',
    scattered: [
      'A WhatsApp group with 400 people and no search',
      'A Facebook group where the good post is from 2021',
      'Word of mouth, if you already know somebody',
      'A marketplace built for a different kind of buyer',
      'A job board that has never heard of your situation',
      'A housing site that does not know what you need',
      'An organisation doing good work you have not heard of',
      'Someone who solved this exact problem last year, and moved on',
    ],
    close:
      'None of it is connected. All of it depends on already knowing where to look — which is the one thing you do not have when you are new.',
  },
} as const;

/**
 * The transition into the product. Deliberately one line, deliberately calm.
 */
export const WHY_DIASPORA = {
  eyebrow: 'Why Diaspora',
  headline: 'Diaspora brings it together.',
  body: [
    'One place, organised around where you actually live, where the housing, the work, the marketplace, the services, the events, the organisations and the knowledge all sit next to each other — because in real life they are all the same problem.',
    'And where the people who already know the answers are findable, rather than hypothetical.',
  ],
  verbs: [
    { verb: 'Discover', detail: 'what is genuinely near you' },
    { verb: 'Connect', detail: 'with people, not with strangers' },
    { verb: 'Participate', detail: 'in what your community is already doing' },
    { verb: 'Contribute', detail: 'what you have worked out' },
    { verb: 'Grow', detail: 'whatever you are building' },
    { verb: 'Stay informed', detail: 'about the place you live' },
  ],
} as const;

export interface JourneyStep {
  number: number;
  title: string;
  detail: string;
  screenshot?: ScreenshotId;
}

export const HOW_IT_WORKS: JourneyStep[] = [
  {
    number: 1,
    title: 'Download Diaspora',
    detail:
      'Get the app from Google Play or the App Store. It works on Android and iPhone.',
  },
  {
    number: 2,
    title: 'Set up your profile',
    detail:
      'Verify your phone number, say where you are and where you are from. You choose what else to verify and who can see it.',
    screenshot: 'trust-center',
  },
  {
    number: 3,
    title: 'Find your community',
    detail:
      'Diaspora orients around where you actually live — your city, your neighbourhood, the communities you are part of. Set the radius you want to see.',
    screenshot: 'discover',
  },
  {
    number: 4,
    title: 'Find what you need',
    detail:
      'A room, a job, a plumber, a sofa, an event on Saturday, or the guide that explains what that letter means.',
    screenshot: 'housing',
  },
  {
    number: 5,
    title: 'Connect and participate',
    detail:
      'Message people directly, apply for things, follow organisations, save what you are interested in, and turn up to what is happening.',
    screenshot: 'messaging',
  },
  {
    number: 6,
    title: 'Contribute and grow',
    detail:
      'Answer the question you have answered before. Write the guide you wish existed. List the room, post the role, run the event, build the thing.',
    screenshot: 'creator-studio',
  },
];

/**
 * Mid-page and closing calls to action. Kept together so the escalation across
 * a page is visible in one place rather than scattered through six components.
 */
export const CTA_COPY = {
  hero: {
    headline: BRAND.tagline,
    body: 'Diaspora brings together the people, opportunities, services, knowledge and communities that make life abroad easier to navigate.',
  },
  midway: {
    headline: 'There is more to diaspora life than a group chat.',
    body: 'Everything above is in one app, organised around the place you actually live.',
  },
  afterFeatures: {
    headline: 'Ready to explore your community?',
    body: 'Set your location, set your radius, and see what is actually there.',
  },
  final: {
    headline: 'Your community is out there. Now there is a place to find it.',
    body: 'Free to download. Free to use. Built for the people who arrived and stayed.',
  },
} as const;
