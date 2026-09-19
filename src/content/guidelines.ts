/**
 * Diaspora — community guidelines, and the trust model behind them.
 *
 * The guidelines are written to be read by somebody who is not a lawyer and is
 * not in the mood. Short rule, plain reason, concrete example of what crossing
 * it looks like.
 */

export interface Guideline {
  id: string;
  rule: string;
  summary: string;
  detail: string;
  /** What breaking this actually looks like. Keeps the rule from being abstract. */
  examples: string[];
}

export const GUIDELINES: Guideline[] = [
  {
    id: 'respect',
    rule: 'Be respectful',
    summary: 'Treat people with dignity.',
    detail:
      'Disagreement is fine. Contempt is not. Everyone here is somebody trying to make a life work in a place that was not built around them, and that includes the person you are annoyed with.',
    examples: [
      'Insults, mockery or pile-ons',
      'Comments about someone’s accent, appearance or status',
      'Treating a newcomer’s question as a stupid one',
    ],
  },
  {
    id: 'honesty',
    rule: 'Be honest',
    summary: 'Do not misrepresent yourself, your products or your services.',
    detail:
      'Say what you are actually offering, at the price you are actually charging, in the condition it is actually in. If you are not the owner, the landlord or the employer, say so.',
    examples: [
      'Photos that are not of the thing you are selling',
      'A room advertised at a price that changes on contact',
      'Claiming qualifications or a licence you do not hold',
    ],
  },
  {
    id: 'no-scams',
    rule: 'Do not scam',
    summary: 'Fraud, deception and manipulation have no place here.',
    detail:
      'Newcomers are targeted, deliberately and constantly, by people who know they are new. Anyone who does it here is removed. This is the rule we act on fastest.',
    examples: [
      'Deposits for a property that does not exist',
      'Advance fees for a job or a visa',
      'Pressure to move the conversation and the payment off the platform',
      'Fake charity or fundraising appeals',
    ],
  },
  {
    id: 'privacy',
    rule: 'Protect privacy',
    summary: 'Do not expose another person’s private information.',
    detail:
      'Somebody’s address, phone number, immigration status, documents or family situation are theirs to share. Publishing them — or threatening to — is a serious breach, and it can put a person in real danger.',
    examples: [
      'Posting someone’s address or documents',
      'Sharing screenshots of a private conversation to shame someone',
      'Speculating publicly about a person’s immigration status',
    ],
  },
  {
    id: 'harassment',
    rule: 'Do not harass',
    summary: 'Respect boundaries.',
    detail:
      'If someone stops replying, that is an answer. Repeated unwanted contact, following someone across the platform, or sexual messages nobody asked for will get you removed.',
    examples: [
      'Messaging repeatedly after being ignored or blocked',
      'Unsolicited sexual messages or images',
      'Contacting someone through a listing to reach them personally',
    ],
  },
  {
    id: 'discrimination',
    rule: 'Do not discriminate',
    summary: 'Different backgrounds belong here.',
    detail:
      'Diaspora exists because of people who moved. Nobody on it gets to decide that some origins, religions, languages, sexualities or abilities are less welcome than others.',
    examples: [
      'Listings that exclude people by ethnicity, religion or nationality',
      'Slurs, or "jokes" that work as slurs',
      'Refusing service on grounds that have nothing to do with the service',
    ],
  },
  {
    id: 'responsible-sharing',
    rule: 'Share responsibly',
    summary: 'Especially when you are publishing advice.',
    detail:
      'A guide about visas, tenancy or healthcare is something a person may act on. Say what you actually know, say when you are unsure, say when a rule last changed, and do not present a guess as a fact.',
    examples: [
      'Legal, medical or immigration advice presented as certain',
      'Out-of-date information left published as current',
      'Rumours passed on as confirmed',
    ],
  },
  {
    id: 'reporting',
    rule: 'Report problems',
    summary: 'Help keep the community healthy.',
    detail:
      'If something is wrong, tell us. Reporting is anonymous to the person reported, it takes a few seconds, and it is how moderation actually finds things. A community that reports is a community that stays usable.',
    examples: [
      'A listing that looks like a scam',
      'A member behaving abusively',
      'A guide with information that is now dangerously wrong',
    ],
  },
];

/**
 * What happens when a rule is broken. Written as expectations rather than
 * promises: moderation is people making judgements, and saying otherwise would
 * be its own kind of dishonesty.
 */
export const ENFORCEMENT = {
  intro:
    'Reports are reviewed by moderators. What happens next depends on what was done and whether it has happened before.',
  steps: [
    {
      title: 'A warning',
      detail: 'For a first, minor breach where the intent looks like carelessness rather than harm.',
    },
    {
      title: 'Content removed',
      detail: 'A listing, guide, message or event taken down, with the reason given to whoever posted it.',
    },
    {
      title: 'Restricted access',
      detail:
        'Some parts of the platform become unavailable — posting, messaging, selling — while the rest stays open.',
    },
    {
      title: 'Suspension or removal',
      detail:
        'For fraud, harassment, endangering someone, or repeated breaches after warnings.',
    },
  ],
  appeal:
    'Every decision can be appealed from inside the app, and the actions taken on your account are visible to you in your audit log. We would rather reverse a wrong call than defend it.',
} as const;

/**
 * Trust and safety, described honestly.
 *
 * §22 of the brief is explicit: do not claim the platform can guarantee safety.
 * The framing throughout is "more to go on", never "safe".
 */
export const TRUST_MODEL = {
  headline: 'We cannot make strangers safe. We can make them less unknown.',
  intro:
    'No platform can guarantee that the person on the other side of a listing is who they say they are, or that a deal will go the way it should. Anyone who tells you otherwise is selling something. What we can do is give you more to go on before you decide — and act quickly when something goes wrong.',
  pillars: [
    {
      id: 'verification',
      title: 'Verification',
      summary: 'Four separate checks, shown separately.',
      detail:
        'A member can verify their phone number, their identity, their residency and their diaspora status. Each is its own check and each displays on its own, so you can see exactly what has been confirmed rather than trusting one undifferentiated badge. Filters on housing, jobs and marketplace let you narrow to verified members.',
      limit:
        'A verified identity means we checked a document. It does not mean the person is trustworthy.',
    },
    {
      id: 'reputation',
      title: 'Reputation',
      summary: 'Earned from participation, and scoped to a place.',
      detail:
        'Reputation comes from what somebody has actually done on the platform: guides that people found helpful, reviews from members who dealt with them, sustained participation. It is tracked per country, because being well known in one community tells you very little about someone in another.',
      limit:
        'A new member with no reputation is not a bad member. It just means there is nothing to go on yet.',
    },
    {
      id: 'reviews',
      title: 'Reviews',
      summary: 'Written by people who dealt with them.',
      detail:
        'Providers and sellers carry reviews from members. They are attached to real accounts, not anonymous drive-bys, and they are visible before you make contact.',
      limit: 'A handful of reviews is a signal, not a verdict.',
    },
    {
      id: 'reporting',
      title: 'Reporting and moderation',
      summary: 'One tap, from anywhere.',
      detail:
        'Any listing, message, guide or member can be reported from where you found it. Reports go to a moderation queue that community moderators work through. You can block someone outright, and blocked members cannot reach you.',
      limit:
        'Moderation is people reading reports. It is not instant, and it is not infallible.',
    },
    {
      id: 'privacy',
      title: 'Privacy controls',
      summary: 'You decide how visible you are.',
      detail:
        'Choose who can see the documents you have verified, whether your phone number is visible, and how precisely your location appears — from an exact point to a general area. Manage your devices and sessions, and review the security activity on your account.',
      limit:
        'Anything you publish can be screenshotted. Privacy settings control distribution, not memory.',
    },
  ],
  advice: {
    title: 'What we ask you to do',
    intro: 'The platform helps. It is not a substitute for the ordinary care you would take anywhere.',
    items: [
      'Keep the conversation and the payment on the platform. Pressure to move off it is the single most common opening move in a scam.',
      'View a property, or speak to a person, before you send any money.',
      'Be suspicious of urgency. "You have to decide today" is a technique.',
      'Never send a deposit to hold something you have not seen.',
      'If you are asked to pay a fee to get a job, it is not a job.',
      'Report it. Even if you did not lose anything, the next person might.',
    ],
  },
} as const;
