import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The bodies the platform quotes, and the countries it holds knowledge for.
 *
 * <p>
 * An issuing authority is the thing a notice is attributed to, and the platform
 * will not publish a notice naming a body Trust has not confirmed. So an
 * unverified authority is not an untidy record: it is a queue of notices that
 * cannot go out, sitting behind a name nobody has checked.
 * </p>
 */

export interface CountryDirectory {
  countryCode: string;
  displayName: string;
  summary: string | null;
  primaryLanguage: string | null;
  isPublished: boolean;
  categoryCount: number;
  guideCount: number;
}

/**
 * Every country the platform holds knowledge for, published or not.
 *
 * <p>
 * Cached briefly: it changes when somebody adds a country, which is rare, and it
 * is read on every load of the desk to populate the picker.
 * </p>
 */
export async function countries(): Promise<ApiResult<CountryDirectory[]>> {
  return api<CountryDirectory[]>('/knowledge/countries?includeUnpublished=true', {
    revalidate: 300,
  });
}

export interface IssuingAuthority {
  issuingAuthorityId: string;
  countryCode: string;
  name: string;
  shortName: string | null;
  authorityType: string;
  description: string | null;
  website: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  /** Whether Trust has confirmed it. The gate every publication passes. */
  isVerified: boolean;
  verifiedAt: string | null;
  /** Whether notices may still name it. */
  isActive: boolean;
  revision: number | null;
}

/**
 * The bodies that issue for one country.
 *
 * <p>
 * <b>There is no cross-country list.</b> The platform's route is per country, so
 * this desk asks one country at a time and cannot answer "which authorities are
 * blocked everywhere" — the country picker is the only way in.
 * </p>
 */
export async function authorities(countryCode: string): Promise<ApiResult<IssuingAuthority[]>> {
  return api<IssuingAuthority[]>(
    `/intelligence/countries/${encodeURIComponent(countryCode)}/authorities`
  );
}

/**
 * Raises a claim with Trust that a body is what it says it is.
 *
 * <p>
 * This records the claim; Trust decides it. Evidence is a media reference and
 * never a URL — a screenshot somebody can produce, not a link that can change
 * after the reviewer looked at it.
 * </p>
 */
export async function submitAuthorityVerification(
  authorityId: string,
  notes?: string
): Promise<ApiResult<unknown>> {
  return api(`/intelligence/authorities/${authorityId}/verification`, {
    method: 'POST',
    body: { evidence: [], notes: notes || null },
  });
}

/** Withdraws a body. Notices may no longer name it. */
export async function archiveAuthority(authorityId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/authorities/${authorityId}`, { method: 'DELETE' });
}

export async function restoreAuthority(authorityId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/authorities/${authorityId}/restore`, { method: 'POST' });
}
