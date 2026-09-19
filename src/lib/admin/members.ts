import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What the platform lets staff do to a member's account.
 *
 * <p>
 * <b>Three actions, and no way to look anybody up.</b> `/admin/accounts` exposes
 * suspend, reinstate and disable, and that is the whole of it. The permissions
 * for reading any member (<code>identity:users:read</code>), reading their
 * security history, signing them out and assigning them a role all exist in the
 * platform's permission catalogue — and no route anywhere requires any of them,
 * so nothing can call them. They are declared and unreachable.
 * </p>
 *
 * <p>
 * That is why this module takes a member's identifier rather than offering a
 * search, and why making somebody staff is still a database write: role
 * assignment has never had an endpoint.
 * </p>
 */

export interface AccessStateResult {
  accessState?: string;
  accountStatus?: string;
  [key: string]: unknown;
}

/** Suspends an account. A reason is required; the member is told it. */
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
