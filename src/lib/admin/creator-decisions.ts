/**
 * What a reviewer can do with a creator's application to be verified.
 *
 * <p>
 * Apart from <code>creator-applications</code>, which only the server may load,
 * because the form needs these in the browser. The moves and the limits are copied
 * from the Creator module's <code>CreatorVerificationTransitions</code>,
 * <code>CreatorLimits</code> and
 * <code>DecideCreatorVerificationCommandValidator</code>: change them together.
 * </p>
 */

/** The platform's own words. It refuses any other. */
export const CREATOR_DECISIONS = [
  'review',
  'more-information',
  'approve',
  'reject',
  'suspend',
] as const;

export type CreatorDecision = (typeof CREATOR_DECISIONS)[number];

/** The three states that wait for a reviewer, and what can be done from each. */
export const WAITING_STATES: readonly {
  value: string;
  label: string;
  decisions: readonly CreatorDecision[];
}[] = [
  { value: 'Submitted', label: 'Submitted', decisions: ['review', 'more-information', 'suspend'] },
  {
    value: 'UnderReview',
    label: 'Under review',
    decisions: ['more-information', 'approve', 'reject', 'suspend'],
  },
  { value: 'AppealPending', label: 'Under appeal', decisions: ['approve', 'reject', 'suspend'] },
];

export function waitingState(value: string | undefined) {
  return WAITING_STATES.find((state) => state.value === value);
}

export const MAX_REASON_LENGTH = 4000;

/** The platform keeps the first ten and drops the rest without a word, so the form stops at ten. */
export const MAX_REQUESTS = 10;
export const MAX_REQUEST_LENGTH = 1000;
