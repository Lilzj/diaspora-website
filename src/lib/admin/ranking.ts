import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What the platform decides to show people, and the rules that stop it.
 *
 * <p>
 * Both records carry <code>isImplemented</code>, which is the field an operator
 * most needs and would not think to ask for: a configured row naming a key
 * nothing implements contributes silent zeroes to every score on its surface, or
 * enforces nothing at all. The symptom is a feed that feels slightly wrong and
 * points at nothing, so the console leads with it.
 * </p>
 */

export interface RankingStrategy {
  strategyId: string;
  key: string;
  kind: string;
  surface: string;
  targetType: string | null;
  description: string;
  /** 0–1. What this strategy's raw score is multiplied by before summing. */
  weight: number;
  order: number;
  isEnabled: boolean;
  /** Whether it runs for a member the platform knows nothing about. */
  runsOnColdStart: boolean;
  minimumScore: number;
  isImplemented: boolean;
}

export interface RecommendationPolicy {
  policyId: string;
  key: string;
  kind: string;
  /** `Exclude` or `Demote`. */
  effect: string;
  description: string;
  isEnabled: boolean;
  /** A system policy refuses to be disabled. */
  isSystem: boolean;
  order: number;
  demotionFactor: number;
  /** Empty means every surface. */
  surfaces: string[];
  /** Empty means every target type. */
  targetTypes: string[];
  isImplemented: boolean;
}

export async function strategies(surface?: string): Promise<ApiResult<RankingStrategy[]>> {
  const query = new URLSearchParams();
  if (surface) query.set('surface', surface);

  return api<RankingStrategy[]>(`/recommendations/operations/strategies?${query}`);
}

export async function policies(): Promise<ApiResult<RecommendationPolicy[]>> {
  return api<RecommendationPolicy[]>('/recommendations/operations/policies');
}

/** Retunes one surface's ranking. Audited, and takes effect immediately. */
export async function setStrategyEnabled(
  strategyId: string,
  isEnabled: boolean
): Promise<ApiResult<unknown>> {
  return api(`/recommendations/operations/strategies/${strategyId}`, {
    method: 'PUT',
    body: { isEnabled },
  });
}

/** Changes one policy. A system policy refuses to be disabled. */
export async function setPolicyEnabled(
  policyId: string,
  isEnabled: boolean
): Promise<ApiResult<unknown>> {
  return api(`/recommendations/operations/policies/${policyId}`, {
    method: 'PUT',
    body: { isEnabled },
  });
}
