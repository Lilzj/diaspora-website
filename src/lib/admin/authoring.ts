import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Writing official information as Diaspora.
 *
 * <p>
 * Decided 7 Oct 2026: notices, visa advisories and embassy details are written
 * by platform admins here, and the app shows them as "Posted by Diaspora
 * platform admin", never as a government's. Every one names the country's
 * platform authority as its issuer, which the server creates and confirms on
 * first use, so nothing written here waits for a Trust case or needs a source.
 * A source is still worth giving when there is one: members see it.
 * </p>
 */

interface Authority {
  issuingAuthorityId: string;
  countryCode: string;
  name: string;
}

export interface NoticeCategory {
  key: string;
  name: string;
}

interface Created {
  card?: { officialNoticeId: string };
  visaAdvisoryId?: string;
  embassyId?: string;
}

/** The platform's authority for a country, made and confirmed the first time. */
export async function platformAuthority(countryCode: string): Promise<ApiResult<Authority>> {
  return api<Authority>(
    `/intelligence/countries/${encodeURIComponent(countryCode)}/platform-authority`,
    { method: 'POST' }
  );
}

export async function noticeCategories(): Promise<ApiResult<NoticeCategory[]>> {
  return api<NoticeCategory[]>('/intelligence/categories');
}

export interface NoticeDraft {
  countryCode: string;
  categoryKey: string;
  title: string;
  summary: string;
  content: string;
  severity: string;
  sourceUrl: string | null;
  referenceNumber: string | null;
  expiresAt: string | null;
}

/**
 * Creates a notice as Diaspora and, when asked, publishes it.
 *
 * <p>
 * The workflow is draft → submitted → verified → published. Verifying asks
 * "did the issuer really say this", and for the platform's own notice the admin
 * writing it is the issuer, so this confirms it in the same step rather than
 * sending it to the verify queue.
 * </p>
 */
export async function writeNotice(
  draft: NoticeDraft,
  publish: boolean
): Promise<ApiResult<{ noticeId: string; published: boolean }>> {
  const authority = await platformAuthority(draft.countryCode);
  if (!authority.ok) return authority;

  const created = await api<Created>('/intelligence/notices', {
    method: 'POST',
    body: {
      countryCode: draft.countryCode,
      categoryKey: draft.categoryKey,
      authorityId: authority.data.issuingAuthorityId,
      title: draft.title,
      summary: draft.summary,
      content: draft.content,
      severity: draft.severity,
    },
  });
  if (!created.ok) return created;

  const noticeId = created.data.card?.officialNoticeId ?? '';

  if (draft.sourceUrl || draft.referenceNumber || draft.expiresAt) {
    const detailed = await api(`/intelligence/notices/${noticeId}`, {
      method: 'PUT',
      body: {
        sourceUrl: draft.sourceUrl,
        referenceNumber: draft.referenceNumber,
        expiresAt: draft.expiresAt,
        setDates: draft.expiresAt !== null,
      },
    });
    if (!detailed.ok) return detailed;
  }

  if (!publish) return { ok: true, data: { noticeId, published: false } } as ApiResult<{
    noticeId: string;
    published: boolean;
  }>;

  for (const [path, body] of [
    [`/intelligence/notices/${noticeId}/submit`, undefined],
    [
      `/intelligence/notices/${noticeId}/verify`,
      { approved: true, note: 'Written by a Diaspora platform admin.' },
    ],
    [`/intelligence/notices/${noticeId}/publish`, undefined],
  ] as const) {
    const step = await api(path, { method: 'POST', body });
    if (!step.ok) return step;
  }

  return { ok: true, data: { noticeId, published: true } } as ApiResult<{
    noticeId: string;
    published: boolean;
  }>;
}

export interface VisaDraft {
  countryCode: string;
  appliesToCountryCode: string | null;
  title: string;
  summary: string;
  content: string | null;
  visaCategory: string | null;
  processingTime: string | null;
  applicationUrl: string | null;
  sourceUrl: string | null;
  requirements: string[];
  documents: string[];
}

/** Creates a visa advisory as Diaspora and, when asked, publishes it. */
export async function writeVisaAdvisory(
  draft: VisaDraft,
  publish: boolean
): Promise<ApiResult<{ visaAdvisoryId: string }>> {
  const authority = await platformAuthority(draft.countryCode);
  if (!authority.ok) return authority;

  const created = await api<Created>('/intelligence/visas', {
    method: 'POST',
    body: {
      countryCode: draft.countryCode,
      appliesToCountryCode: draft.appliesToCountryCode,
      authorityId: authority.data.issuingAuthorityId,
      title: draft.title,
      summary: draft.summary,
    },
  });
  if (!created.ok) return created;

  const visaAdvisoryId = created.data.visaAdvisoryId ?? '';

  const detailed = await api(`/intelligence/visas/${visaAdvisoryId}`, {
    method: 'PUT',
    body: {
      title: draft.title,
      summary: draft.summary,
      content: draft.content,
      visaCategory: draft.visaCategory,
      processingTime: draft.processingTime,
      applicationUrl: draft.applicationUrl,
      sourceUrl: draft.sourceUrl,
      requirements: draft.requirements,
      documents: draft.documents,
    },
  });
  if (!detailed.ok) return detailed;

  if (publish) {
    const published = await api(`/intelligence/visas/${visaAdvisoryId}/publish`, {
      method: 'POST',
    });
    if (!published.ok) return published;
  }

  return { ok: true, data: { visaAdvisoryId } } as ApiResult<{ visaAdvisoryId: string }>;
}

export interface EmbassyDraft {
  countryCode: string;
  servesCountryCode: string;
  name: string;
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
}

/** Records a mission as Diaspora, attributed to the platform authority. */
export async function writeEmbassy(draft: EmbassyDraft): Promise<ApiResult<{ embassyId: string }>> {
  const authority = await platformAuthority(draft.countryCode);
  if (!authority.ok) return authority;

  const created = await api<Created>('/intelligence/embassies', {
    method: 'POST',
    body: {
      countryCode: draft.countryCode,
      servesCountryCode: draft.servesCountryCode,
      name: draft.name,
      city: draft.city,
      address: draft.address,
    },
  });
  if (!created.ok) return created;

  const embassyId = created.data.embassyId ?? '';

  const detailed = await api(`/intelligence/embassies/${embassyId}`, {
    method: 'PUT',
    body: {
      name: draft.name,
      city: draft.city,
      address: draft.address,
      telephone: draft.telephone,
      emergencyTelephone: draft.emergencyTelephone,
      email: draft.email,
      website: draft.website,
      appointmentUrl: draft.appointmentUrl,
      requiresAppointment: draft.requiresAppointment,
      offersPassportServices: draft.offersPassportServices,
      offersVisaServices: draft.offersVisaServices,
      offersConsularServices: draft.offersConsularServices,
      offersEmergencyAssistance: draft.offersEmergencyAssistance,
      authorityId: authority.data.issuingAuthorityId,
      setAuthority: true,
    },
  });
  if (!detailed.ok) return detailed;

  return { ok: true, data: { embassyId } } as ApiResult<{ embassyId: string }>;
}
