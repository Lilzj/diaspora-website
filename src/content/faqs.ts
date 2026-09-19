/**
 * Diaspora — frequently asked questions.
 *
 * Answers are written in the present tense, describing capability the member
 * has. The one place the site still declines to state a figure is geographic
 * coverage, because naming countries would mean inventing a number.
 */

export interface Faq {
  id: string;
  question: string;
  /** Plain text, one to three short paragraphs. */
  answer: string[];
  /** Optional link to the page that goes deeper. */
  link?: { label: string; href: string };
  /** Groups the FAQ on /features and the homepage. */
  topic: 'about' | 'using' | 'trust' | 'download';
}

export const FAQS: Faq[] = [
  {
    id: 'what-is-diaspora',
    topic: 'about',
    question: 'What is Diaspora?',
    answer: [
      'Diaspora is a mobile app for people living away from where they call home. It brings together the things that are usually scattered across group chats, word of mouth and a dozen unrelated websites: housing, jobs, a local marketplace, service providers, community events and organisations, and guides written by people who have already worked out how things function where you are.',
      'It is organised around where you actually are, so what you see is what is near you and relevant to your community.',
    ],
    link: { label: 'See what it does', href: '/features' },
  },
  {
    id: 'who-is-it-for',
    topic: 'about',
    question: 'Who is Diaspora for?',
    answer: [
      'Anyone living away from home — whether you arrived last week or fifteen years ago. It is built for the person trying to find a room and the person letting one, the jobseeker and the employer, the newcomer asking a question and the member who already knows the answer.',
      'It is also for the organisations, businesses and service providers who serve those communities.',
    ],
    link: { label: 'Find yourself', href: '/#audiences' },
  },
  {
    id: 'is-it-free',
    topic: 'about',
    question: 'Is Diaspora free?',
    answer: [
      'Downloading the app and using the core of it is free. Finding housing, finding work, browsing the marketplace, reading and writing guides, messaging, events and organisations — none of that costs anything.',
      'There are paid options for people who want to promote something: putting a listing, a role or a profile in front of more of the community. Those are optional, and they do not change what the free experience gives you.',
    ],
  },
  {
    id: 'where-available',
    topic: 'about',
    question: 'Which countries and cities does Diaspora cover?',
    answer: [
      'Diaspora works wherever you are. The app asks where you live when you set it up and orients everything — listings, jobs, events, guides, providers — around that place and the communities you belong to.',
      'We open communities one at a time and go deep rather than wide, because a platform for people living away from home only works if the people in it are real, nearby and willing to help.',
    ],
  },
  {
    id: 'jobs',
    topic: 'using',
    question: 'Can I find jobs on Diaspora?',
    answer: [
      'Yes. Jobs are one of the main parts of the app. You can filter by contract type, by distance, and by the things that decide whether a role is possible for you — including whether the employer sponsors visas.',
      'You can apply from inside the app with your profile and a CV, and you can look up an employer before you apply.',
    ],
    link: { label: 'How jobs work', href: '/features#work' },
  },
  {
    id: 'housing',
    topic: 'using',
    question: 'Can I find housing?',
    answer: [
      'Yes. Rooms, apartments and house-shares, searchable by distance from wherever you actually need to be, with lifestyle filters for shared living and profiles for the people letting them.',
      'You can enquire and apply through the app rather than handing out your phone number.',
    ],
    link: { label: 'How housing works', href: '/features#settle' },
  },
  {
    id: 'buy-sell',
    topic: 'using',
    question: 'Can I buy and sell things?',
    answer: [
      'Yes. The marketplace is for buying and selling locally — furniture, electronics, the whole business of setting a life up from nothing. Listings say what condition something is in and whether it is for sale, rent, swap or free, and you can filter to sellers who have completed verification.',
    ],
    link: { label: 'How the marketplace works', href: '/features#trade' },
  },
  {
    id: 'create-content',
    topic: 'using',
    question: 'Can I write guides or publish content?',
    answer: [
      'Yes, and this is one of the parts of Diaspora we care about most. Any member can write a guide about how something works where they live — registering with a doctor, dealing with a landlord, which office to go to and what to bring.',
      'Guides are attributed to you, versioned so they can be kept current, and voted on as helpful by the people who used them. Creator Studio collects your work and shows how far it reached.',
    ],
    link: { label: 'For creators', href: '/features#creators' },
  },
  {
    id: 'organisations',
    topic: 'using',
    question: 'Can organisations use Diaspora?',
    answer: [
      'Yes. Community organisations, associations, churches, mosques, student groups and clubs create a profile that members follow, publish events and announcements, and manage the people involved.',
      'That includes membership programmes with tiers and joining rules, roles and permissions, volunteering with applications and logged hours, polls, fundraising campaigns, and a dashboard covering members, events and activity.',
    ],
    link: { label: 'For organisations', href: '/features#organizations' },
  },
  {
    id: 'verification',
    topic: 'trust',
    question: 'How does verification work?',
    answer: [
      'There are four separate checks: your phone number, your identity, your residency, and your diaspora status. You complete the ones you want to, and each shows separately on your profile.',
      'You control who can see what you have verified. On housing, jobs and the marketplace, you can filter to members who have completed the checks that matter to you.',
    ],
    link: { label: 'How trust works', href: '/community#trust' },
  },
  {
    id: 'safety',
    topic: 'trust',
    question: 'How does Diaspora keep the community safe?',
    answer: [
      'Honestly: no platform can guarantee safety, and we are not going to claim we can. What we do is reduce how much of a stranger a stranger is — verification, reputation, reviews — and act on what goes wrong, through reporting, blocking and moderation.',
      'We also publish the guidelines everyone is held to, and let you appeal any decision made about your account.',
    ],
    link: { label: 'Trust & Safety', href: '/community#trust' },
  },
  {
    id: 'data',
    topic: 'trust',
    question: 'What do you do with my data?',
    answer: [
      'You control how visible you are: who can see your verified documents, whether your phone number is shown, and how precisely your location appears — down to a general area rather than an exact point.',
      'You can also see the devices signed in to your account and the security activity on it.',
    ],
    link: { label: 'Privacy controls', href: '/community#privacy' },
  },
  {
    id: 'android',
    topic: 'download',
    question: 'Is there an Android app?',
    answer: [
      'Yes. Diaspora runs on Android 8.0 and later, phones and tablets, and is built from the same codebase as the iOS app — so both platforms get the same features.',
    ],
    link: { label: 'Download', href: '/download' },
  },
  {
    id: 'iphone',
    topic: 'download',
    question: 'Is there an iPhone app?',
    answer: [
      'Yes. Diaspora runs on iPhone and iPad, iOS 15.1 and later, with the same features as the Android app.',
    ],
    link: { label: 'Download', href: '/download' },
  },
  {
    id: 'web-version',
    topic: 'download',
    question: 'Is there a web version?',
    answer: [
      'No. Diaspora is a mobile app, and this website is here to explain it rather than to be it. There is no account to create here and nothing to sign in to.',
    ],
  },
  {
    id: 'where-download',
    topic: 'download',
    question: 'Where can I download it?',
    answer: [
      'From Google Play and the App Store. The buttons on this page take you straight there.',
    ],
    link: { label: 'Download page', href: '/download' },
  },
];

export function faqsByTopic(topic: Faq['topic']): Faq[] {
  return FAQS.filter((faq) => faq.topic === topic);
}

/** The short set shown on the homepage. */
export const HOMEPAGE_FAQ_IDS = [
  'what-is-diaspora',
  'who-is-it-for',
  'is-it-free',
  'where-available',
  'safety',
  'where-download',
];

export const HOMEPAGE_FAQS = HOMEPAGE_FAQ_IDS.map(
  (id) => FAQS.find((faq) => faq.id === id)!
).filter(Boolean);
