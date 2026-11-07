import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Account actions one member of staff proposes and a second decides (7 Nov 2026).
 *
 * <p>
 * Suspending, closing and reopening an account, and granting Admin or SuperAdmin,
 * no longer happen when somebody presses the button. The platform answers
 * <code>202</code> with a <b>proposal</b>, and the account changes only when a
 * different member of staff — holding the permission the action needs, and above
 * the account in rank — confirms it here. The proposer may withdraw it.
 * </p>
 *
 * <p>
 * One kind arrives with nobody behind it: a suspension the platform raised after
 * a member's third strike. It names the moderation case that raised it and waits
 * for a member of staff to <b>adopt</b> it — their note replaces the platform's
 * and is what the member reads — after which a different member of staff
 * confirms it. Until adopted it can be declined, not confirmed.
 * </p>
 *
 * <p>
 * Shape: <code>AccountActionProposalResponse</code>, in the backend's
 * <code>src/Diaspora.Contracts/Identity/V1/Responses</code>.
 * </p>
 */
export interface AccountActionProposal {
  id: string;
  /** Suspend, Disable, GrantRole or Reactivate. */
  kind: string;
  targetUserId: string;
  /** The account's name now. Null if the account cannot be read. */
  targetFullName: string | null;
  targetRole: string | null;
  /** Null while a platform-raised suspension waits for somebody to adopt it. */
  proposedBy: string | null;
  proposedByName: string | null;
  /** The moderation case whose third strike raised it; null when staff proposed it. */
  raisedByCaseId: string | null;
  /** True while nobody on the staff is behind it: adopt or decline, not confirm. */
  awaitsProposer: boolean;
  /** A moderation reason code's name. Null for a role grant. */
  reasonCode: string | null;
  /** The reason as the member reads it. */
  reasonLabel: string | null;
  note: string;
  /** When a proposed suspension would end. Null means until reviewed. */
  until: string | null;
  /** The role a GrantRole proposal gives. */
  role: string | null;
  /** Pending, Confirmed, Declined or Withdrawn. */
  status: string;
  decidedBy: string | null;
  decidedByName: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  createdAt: string;
}

export const PROPOSAL_STATUSES = ['Pending', 'Confirmed', 'Declined', 'Withdrawn'] as const;

/** What each kind proposes, in words. */
export const PROPOSAL_KINDS: Record<string, string> = {
  Suspend: 'Suspend the account',
  Disable: 'Close the account',
  Reactivate: 'Reopen the closed account',
  GrantRole: 'Grant a staff role',
};

/** A list, newest first. `limit` is at most 200; the platform's default is 50. */
export async function accountActions(
  filters: { status?: string; userId?: string; limit?: number } = {}
): Promise<ApiResult<AccountActionProposal[]>> {
  const query = new URLSearchParams();
  if (filters.status) query.set('status', filters.status);
  if (filters.userId) query.set('userId', filters.userId);
  query.set('limit', String(filters.limit ?? 50));

  return api<AccountActionProposal[]>(`/admin/account-actions?${query}`);
}

/** A second member of staff agrees, and the action is carried out. The note is optional. */
export async function confirmAccountAction(
  id: string,
  note?: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/account-actions/${id}/confirm`, {
    method: 'POST',
    body: { note: note || null },
  });
}

/** A second member of staff disagrees; nothing is done. The note is required — the proposer reads why. */
export async function declineAccountAction(
  id: string,
  note: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/account-actions/${id}/decline`, {
    method: 'POST',
    body: { note },
  });
}

/** The proposer takes it back before anybody has decided. */
export async function withdrawAccountAction(
  id: string,
  note?: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/account-actions/${id}/withdraw`, {
    method: 'POST',
    body: { note: note || null },
  });
}

/**
 * Takes up a suspension the platform raised, as the caller's own proposal. The
 * note is required, at least ten characters, and replaces the platform's: it is
 * what the member reads.
 */
export async function adoptAccountAction(
  id: string,
  note: string
): Promise<ApiResult<AccountActionProposal>> {
  return api<AccountActionProposal>(`/admin/account-actions/${id}/adopt`, {
    method: 'POST',
    body: { note },
  });
}
