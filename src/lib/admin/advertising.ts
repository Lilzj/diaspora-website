import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Advertising campaigns waiting on a decision.
 *
 * <p>
 * Money changes hands on the other side of this queue, so the platform holds two
 * rules the console repeats rather than reinvents: a rejection needs a reason,
 * and nobody decides their own campaign.
 * </p>
 */

export interface AdMoney {
  minorUnits: number;
  currency: string;
  exponent: number;
}

export interface AdAudience {
  countryCodes: string[];
  communityIds: string[];
  neighbourhoodIds: string[];
  interests: string[];
  categories: string[];
  isEveryone: boolean;
  constrainedDimensions: string[];
}

export interface AdCampaignReview {
  decision: string;
  note: string | null;
  decidedAt: string | null;
  canAppeal: boolean;
  appealNote: string | null;
  appealedAt: string | null;
}

export interface AdCampaign {
  id: string;
  name: string;
  objective: string;
  status: string;
  budget: AdMoney;
  spend: AdMoney;
  remaining: AdMoney;
  startsAt: string;
  endsAt: string | null;
  audience: AdAudience;
  creativeMediaId: string | null;
  headline: string | null;
  callToActionLabel: string | null;
  body: string | null;
  placements: { placement?: string; [key: string]: unknown }[];
  review: AdCampaignReview;
  submittedAt: string | null;
  createdAt: string;
}

/** Money as a person reads it, from the platform's minor units and exponent. */
export function money(value: AdMoney): string {
  const amount = value.minorUnits / 10 ** value.exponent;

  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: value.currency,
      maximumFractionDigits: value.exponent,
    }).format(amount);
  } catch {
    return `${amount.toFixed(value.exponent)} ${value.currency}`;
  }
}

/** Who a campaign would reach, in words rather than identifiers. */
export function audienceSummary(audience: AdAudience): string {
  if (audience.isEveryone) return 'Everybody on the platform';

  const parts: string[] = [];
  if (audience.countryCodes.length) parts.push(audience.countryCodes.join(', '));
  if (audience.communityIds.length) parts.push(`${audience.communityIds.length} communities`);
  if (audience.neighbourhoodIds.length)
    parts.push(`${audience.neighbourhoodIds.length} neighbourhoods`);
  if (audience.interests.length) parts.push(audience.interests.join(', '));
  if (audience.categories.length) parts.push(audience.categories.join(', '));

  return parts.length > 0 ? parts.join(' · ') : 'Not narrowed';
}

export async function campaignQueue(take = 25): Promise<ApiResult<AdCampaign[]>> {
  return api<AdCampaign[]>(`/financial/campaigns/reviews/queue?take=${take}`);
}

/**
 * Approves or rejects a campaign.
 *
 * <p>
 * The platform reads the decision as lower-case `approve` or `reject` and does
 * nothing with anything else, so the console sends only those two.
 * </p>
 */
export async function decideCampaign(
  campaignId: string,
  decision: 'approve' | 'reject',
  note?: string
): Promise<ApiResult<unknown>> {
  return api(`/financial/campaigns/reviews/${campaignId}`, {
    method: 'POST',
    body: { decision, note: note || null },
  });
}
