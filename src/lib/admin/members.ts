import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What the platform lets staff do to a member's account.
 *
 * <p>
 * Seven things now. Four of them — looking a member up, reading their security
 * history, signing them out and giving them a role — had permissions declared
 * from the platform's first day and no route that required them, so nothing
 * could call them and every staff account was made with a database write. The
 * routes were added on 19 Sep 2026 because this console needed them.
 * </p>
 */

export interface AccessStateResult {
  accessState?: string;
  accountStatus?: string;
  [key: string]: unknown;
}

/**
 * Suspends an account. A reason is required and recorded. The member is told
 * their account is now suspended, but not why: the notice carries only the new
 * state (checked 6 Nov 2026).
 */
export async function suspendMember(
  userId: string,
  reason: string,
  suspendedUntil?: string
): Promise<ApiResult<AccessStateResult>> {
  return api<AccessStateResult>(`/admin/accounts/${userId}/suspend`, {
    method: 'POST',
    body: {
      reason,
      // Null is not "no date" by accident: the platform reads it as indefinite,
      // pending review, which is a heavier decision than a dated suspension.
      suspendedUntil: suspendedUntil || null,
    },
  });
}

/** Lifts a suspension or a hard lock. */
export async function reinstateMember(
  userId: string,
  notes?: string
): Promise<ApiResult<AccessStateResult>> {
  return api<AccessStateResult>(`/admin/accounts/${userId}/reinstate`, {
    method: 'POST',
    body: { notes: notes || null },
  });
}

/** Closes an account. The heaviest thing this console can do to a member. */
export async function disableMember(
  userId: string,
  reason: string
): Promise<ApiResult<AccessStateResult>> {
  return api<AccessStateResult>(`/admin/accounts/${userId}/disable`, {
    method: 'POST',
    body: { reason },
  });
}

/** A rough check before a call — the platform validates properly. */
export function looksLikeId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.trim());
}


// ── Reading a member ────────────────────────────────────────────────────────

export interface AdminMember {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  role: string;
  isStaff: boolean;
  accessState: string;
  accountStatus: string;
  isPhoneVerified: boolean;
  nationality: string;
  countryOfResidence: string;
  createdAt: string;
  lastLoginAt: string | null;
  statusReason: string | null;
  suspendedUntil: string | null;
}

export interface SecurityEvent {
  id?: string;
  type: string;
  severity: string;
  description?: string | null;
  occurredAt: string;
  ipAddress?: string | null;
  deviceName?: string | null;
}

/**
 * Finds a member by identifier, email address or phone number.
 *
 * A lookup rather than a search: there is no free-text hunt across the
 * membership, which is a different capability with different consequences.
 */
export async function findMember(term: string): Promise<ApiResult<AdminMember>> {
  return api<AdminMember>(`/admin/accounts/lookup?term=${encodeURIComponent(term)}`);
}

export async function memberHistory(
  userId: string,
  limit = 50
): Promise<ApiResult<SecurityEvent[]>> {
  return api<SecurityEvent[]>(`/admin/accounts/${userId}/security-events?limit=${limit}`);
}

/** Signs a member out everywhere without suspending them. */
export async function revokeMemberSessions(
  userId: string,
  reason?: string
): Promise<ApiResult<unknown>> {
  return api(`/admin/accounts/${userId}/sessions/revoke`, {
    method: 'POST',
    body: { reason: reason || null },
  });
}

/**
 * Says again, to the rest of the platform, that this member's phone is verified.
 *
 * Trust keeps its own record of a member's verifications and was never told about
 * a phone, so its checklist showed "Phone Linked — Verify" to everybody. New
 * verifications announce themselves now; accounts verified before that cannot,
 * because confirming an already-verified phone is a no-op.
 *
 * Changes nothing in Identity. A member whose phone is not verified is refused
 * rather than announced.
 */
export async function republishPhoneVerification(
  userId: string
): Promise<ApiResult<unknown>> {
  return api(`/admin/accounts/${userId}/republish-phone-verification`, {
    method: 'POST',
  });
}

/** The roles the platform has, in the order they escalate. */
export const ROLES = [
  { value: 'CommunityUser', label: 'Community member', staff: false },
  { value: 'ServiceProvider', label: 'Service provider', staff: false },
  { value: 'Moderator', label: 'Moderator', staff: true },
  { value: 'Admin', label: 'Admin', staff: true },
  { value: 'SuperAdmin', label: 'Super admin', staff: true },
] as const;

/**
 * Gives a member a role, or takes one away.
 *
 * The platform revokes their sessions with the change, because permissions ride
 * inside the access token: without it a demotion would leave every permission in
 * place until the token expired, and a promotion would grant nothing until then.
 */
export async function assignRole(
  userId: string,
  role: string,
  reason?: string
): Promise<ApiResult<AdminMember>> {
  return api<AdminMember>(`/admin/accounts/${userId}/role`, {
    method: 'PUT',
    body: { role, reason: reason || null },
  });
}
