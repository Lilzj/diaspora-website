import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The things a member looks up when they are about to travel or apply.
 *
 * <p>
 * Embassies and visa advisories are the two records on this platform somebody
 * acts on in the world: they turn up at an address, or they fill in a form
 * because of what we said the rules were. So the fields that matter to a
 * reviewer are not the prose — they are whether it has been checked, whether it
 * is attributed to a real body, and whether the emergency number is there.
 * </p>
 */

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number | null;
}

export interface Embassy {
  embassyId: string;
  name: string;
  description: string | null;
  /** Where the mission physically is. */
  countryCode: string;
  /** Whose nationals it serves. */
  servesCountryCode: string;
  city: string | null;
  address: string | null;
  telephone: string | null;
  emergencyTelephone: string | null;
  email: string | null;
  website: string | null;
  appointmentUrl: string | null;
  requiresAppointment: boolean;
  offersPassportServices: boolean;
  offersVisaServices: boolean;
  offersConsularServices: boolean;
  offersEmergencyAssistance: boolean;
  authorityId: string | null;
  isVerified: boolean;
}

export async function embassies(
  options: { locatedIn?: string; serving?: string } = {}
): Promise<ApiResult<CursorPage<Embassy>>> {
  const query = new URLSearchParams({ limit: '50' });
  if (options.locatedIn) query.set('locatedIn', options.locatedIn);
  if (options.serving) query.set('serving', options.serving);

  return api<CursorPage<Embassy>>(`/intelligence/embassies?${query}`);
}

/** Withdraws a mission from the directory. Soft, so it can come back. */
export async function archiveEmbassy(embassyId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/embassies/${embassyId}`, { method: 'DELETE' });
}

export async function restoreEmbassy(embassyId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/embassies/${embassyId}/restore`, { method: 'POST' });
}

export interface VisaAdvisory {
  visaAdvisoryId: string;
  /** The country the advice is about. */
  countryCode: string;
  /** Whose passport it applies to. Null means anybody's. */
  appliesToCountryCode: string | null;
  title: string;
  summary: string;
  content: string | null;
  visaCategory: string | null;
  status: string;
  authorityId: string;
  authorityName: string;
  /** Whether it came from the authority, rather than from us reading theirs. */
  isOfficial: boolean;
}

export async function visaAdvisories(
  countryCode: string
): Promise<ApiResult<CursorPage<VisaAdvisory>>> {
  return api<CursorPage<VisaAdvisory>>(
    `/intelligence/countries/${encodeURIComponent(countryCode)}/visas?limit=50`
  );
}

/** Withdraws an advisory. Soft, so it can come back. */
export async function archiveVisaAdvisory(advisoryId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/visas/${advisoryId}`, { method: 'DELETE' });
}

export async function restoreVisaAdvisory(advisoryId: string): Promise<ApiResult<unknown>> {
  return api(`/intelligence/visas/${advisoryId}/restore`, { method: 'POST' });
}
