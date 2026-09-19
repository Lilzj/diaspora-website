import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Official notices, and the one question a verifier answers about them.
 *
 * <p>
 * Not "is this notice true" but "did that authority really issue this". A notice
 * whose source turns out to be a forwarded screenshot is refused here and goes
 * back to the desk as a draft, whatever it says.
 * </p>
 *
 * <p>
 * The platform tracks where a notice is in the workflow and what is known about
 * its provenance <b>separately</b>, and they do not move together: a published
 * notice can become rejected here without moving in the workflow, and live plus
 * known-unconfirmed is exactly the combination an editor needs to see.
 * </p>
 */

export interface NoticeCard {
  officialNoticeId: string;
  title: string;
  summary: string;
  countryCode: string;
  region: string | null;
  categoryKey: string;
  categoryName: string;
  severity: string;
  status: string;
  verificationStatus: string;
  authorityId: string;
  authorityName: string;
  authorityShortName: string | null;
  authorityType: string;
}

export interface Notice {
  card: NoticeCard;
  content: string;
  referenceNumber: string | null;
  sourceUrl: string | null;
  verificationNote: string | null;
  revision: number | null;
}

export interface NoticePage {
  items: NoticeCard[];
  nextCursor: string | null;
}

/** Where a notice is in the editorial workflow. */
export const NOTICE_STATUSES = [
  'Submitted',
  'Draft',
  'Verified',
  'Published',
  'Superseded',
  'Archived',
] as const;

/**
 * Notices sent for verification, oldest first — the verifier's own queue.
 *
 * <p>
 * Unpublished notices are visible only to a caller the platform counts as an
 * editor, which it decides from the role rather than from a permission: a
 * Moderator, an Admin or a SuperAdmin. Anybody else gets a page of published
 * notices and no sign that a queue exists.
 * </p>
 */
export async function noticeQueue(status = 'Submitted'): Promise<ApiResult<NoticePage>> {
  const query = new URLSearchParams({ status, limit: '25', sort: 'oldest' });

  return api<NoticePage>(`/intelligence/notices?${query}`);
}

export async function notice(noticeId: string): Promise<ApiResult<Notice>> {
  return api<Notice>(`/intelligence/notices/${noticeId}`);
}

/**
 * Confirms the authority issued it, or refuses.
 *
 * <p>
 * A refusal returns the notice to draft rather than deleting it: the editor who
 * wrote it gets it back with the note, which is how a notice with a bad source
 * link becomes a notice with a good one.
 * </p>
 *
 * <p>
 * <b>Holding the permission is not enough.</b> Verifying is narrower than
 * editing by design — anybody on the desk may write a notice, and confirming
 * that an authority really said it is a separate grant, because a workflow where
 * the person who transcribes also approves verifies nothing. The platform draws
 * that line at the role: Admin and SuperAdmin verify, a Moderator does not.
 * </p>
 */
export async function verifyNotice(
  noticeId: string,
  approved: boolean,
  note?: string
): Promise<ApiResult<unknown>> {
  return api(`/intelligence/notices/${noticeId}/verify`, {
    method: 'POST',
    body: { approved, note: note || null },
  });
}
