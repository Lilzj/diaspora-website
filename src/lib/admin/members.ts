import 'server-only';

import type { AccountActionProposal } from './account-actions';
import { api, type ApiResult } from './api';

/**
 * What the platform lets staff do to a member's account.
 *
 * <p>
 * Four of these — looking a member up, reading their security history, signing
 * them out and giving them a role — had permissions declared from the platform's
 * first day and no route that required them, so nothing could call them and
 * every staff account was made with a database write. The routes were added on
 * 19 Sep 2026 because this console needed them.
 * </p>
 *
 * <p>
 * <b>Since 7 Nov 2026 four of them are proposals.</b> Suspending, closing and
 * reopening an account, and granting Admin or SuperAdmin, answer <code>202</code>
 * with a proposal a second member of staff confirms at
 * <code>/admin/account-actions</code>; nothing has happened to the account when
 * they return. Every action needs a reason; suspending, closing and reopening also
 * need one of the platform's reason codes and a note of at least ten characters,
 * which the member reads. Nobody may act on their own account or on one at or
 * above their rank.
 * </p>
 *
 * <p>
 * Request shapes are the backend's own, in
 * <code>src/Diaspora.Contracts/Identity/V1/Requests</code>.
 * </p>
 */

/**
 * Proposes suspending an account (<code>SuspendAccountRequest</code>). The
 * suspension happens only when a second member of staff confirms it.
 */
export async function suspendMember(
  userId: string,
  reasonCode: string,
  reason: string,
  suspendedUntil?: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/accounts/${userId}/suspend`, {
    method: 'POST',
    body: {
      reasonCode,
      reason,
      // Null is not "no date" by accident: the platform reads it as indefinite,
      // pending review, which is a heavier decision than a dated suspension.
      suspendedUntil: suspendedUntil || null,
    },
  });
}

/**
 * Lifts a suspension or a hard lock (<code>ReinstateAccountRequest</code>). Taken
 * at once, not proposed. The note is required, and the member is told it.
 */
export async function reinstateMember(userId: string, notes: string): Promise<ApiResult<unknown>> {
  return api(`/admin/accounts/${userId}/reinstate`, {
    method: 'POST',
    body: { notes },
  });
}

/**
 * Proposes closing an account (<code>DisableAccountRequest</code>). The heaviest
 * thing this console can do to a member, and it happens only when a second member
 * of staff confirms it.
 */
export async function disableMember(
  userId: string,
  reasonCode: string,
  reason: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/accounts/${userId}/disable`, {
    method: 'POST',
    body: { reasonCode, reason },
  });
}

/**
 * Proposes reopening a closed account (<code>ReactivateAccountRequest</code>) — how
 * a closed member's appeal is honoured. The reason code is the reason the account
 * was closed that this answers. Confirmed by a second member of staff, the member
 * returns at limited access.
 */
export async function reactivateMember(
  userId: string,
  reasonCode: string,
  note: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/accounts/${userId}/reactivate`, {
    method: 'POST',
    body: { reasonCode, note },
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

/** Signs a member out everywhere without suspending them. The reason is required. */
export async function revokeMemberSessions(
  userId: string,
  reason: string
): Promise<ApiResult<unknown>> {
  return api(`/admin/accounts/${userId}/sessions/revoke`, {
    method: 'POST',
    body: { reason },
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

/** The roles a second member of staff must confirm (`RoleGrants.NeedsSecondStaff`). */
export const ROLES_NEEDING_SECOND_STAFF: readonly string[] = ['Admin', 'SuperAdmin'];

/**
 * Gives a member a role, or takes one away (<code>AssignRoleRequest</code>). The
 * reason is required and the member is told it.
 *
 * <p>
 * Two answers. Granting Admin or SuperAdmin is <code>202</code> with a proposal a
 * second member of staff confirms; any other role changes at once and answers
 * <code>200</code> with the member. The caller reads <code>status</code>, not the
 * role it asked for, so the console says what the platform did.
 * </p>
 *
 * <p>
 * A change that happens revokes their sessions, because permissions ride inside
 * the access token: without it a demotion would leave every permission in place
 * until the token expired, and a promotion would grant nothing until then.
 * </p>
 */
export async function assignRole(
  userId: string,
  role: string,
  reason: string
): Promise<ApiResult<AdminMember | AccountActionProposal>> {
  return api<AdminMember | AccountActionProposal>(`/admin/accounts/${userId}/role`, {
    method: 'PUT',
    body: { role, reason },
  });
}
