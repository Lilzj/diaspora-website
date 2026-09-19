import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What this deployment can do with money, and the rules it does it under.
 *
 * <p>
 * Policies are versioned and never edited: publishing writes a new version and
 * closes the old one, so <code>marketplace.commission@2</code> exists alongside
 * <code>@1</code> and every historical charge still points at the rule it was
 * actually charged under. A console that offered an edit would be offering to
 * rewrite what happened.
 * </p>
 */

export interface FinancialPolicy {
  policyId: string;
  policyKey: string;
  kind: string;
  /** `Platform`, `Country`, `Module` or `Product`. */
  scope: string;
  scopeValue: string | null;
  version: number;
  /** Like `marketplace.commission@2`. */
  versionLabel: string;
  description: string;
  isActive: boolean;
  /** A version the platform guarantees and a deployment may not retire. */
  isSystem: boolean;
  parameters: Record<string, string>;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export async function financialPolicies(): Promise<ApiResult<FinancialPolicy[]>> {
  return api<FinancialPolicy[]>('/financial/operations/policies?includeInactive=true');
}

export interface Currency {
  code?: string;
  name?: string;
  exponent?: number;
  symbol?: string | null;
}

export interface FinancialCapabilities {
  /** The adapters registered in this deployment, by name. */
  gateways: string[];
  supportedMethods: string[];
  currencies: Currency[];
  /** False everywhere today. The platform never converts. */
  currencyConversionEnabled: boolean;
  /** Whether this deployment can actually pay somebody. Registration is not coverage. */
  payoutsEnabled: boolean;
}

/**
 * What the deployment can actually do.
 *
 * <p>
 * Worth reading before believing any other money screen: a settlement provider
 * being registered says the deployment does payouts somewhere, and says nothing
 * about whether the capability matrix can route one. The platform reports the
 * second, not the first, precisely so a withdrawal screen is not offered where
 * every amount would be refused.
 * </p>
 */
export async function financialCapabilities(): Promise<ApiResult<FinancialCapabilities>> {
  return api<FinancialCapabilities>('/financial/capabilities');
}
