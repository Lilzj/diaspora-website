import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Community reports, as a view.
 *
 * <p>
 * The queue is grouped by the content reported rather than by report, because
 * five people reporting one post is one decision to make, not five. The decision
 * itself is made on the content's Trust case.
 * </p>
 */

export interface Report {
  reportId: string;
  reason: string;
  details?: string | null;
  reportedAt?: string;
  reporterId?: string;
}

export interface ContentReview {
  verdict?: string | null;
  score?: number | null;
  categories?: string[];
}

export interface ModerationQueueItem {
  contentType: string;
  contentId: string;
  title: string;
  authorId: string;
  authorName: string | null;
  authorLevel: string | null;
  aiReview: ContentReview | null;
  reportCount: number;
  reports: Report[];
  status: string;
  createdAt: string;
}

/**
 * Unused here since 24 Sep 2026, and kept out of `moderationQueue`.
 *
 * <p>
 * <b>The queue never answered in this shape.</b> `GetModerationQueueQuery` is
 * declared `IQuery<IReadOnlyList<ModerationQueueItemResponse>>` — a plain list —
 * so `data.items` was always undefined, `/admin/reports` threw
 * <code>Cannot read properties of undefined (reading 'length')</code> on its
 * first render, and the Community moderation queue could not be opened at all.
 * Typing it as a page did not make it one; it only moved the failure from the
 * type checker to a moderator.
 * </p>
 */
export interface CursorPage<T> {
  items: T[];
  nextCursor?: string | null;
  hasMore?: boolean;
}

export async function moderationQueue(filters: {
  contentType?: string;
  reason?: string;
  cursor?: string;
  limit?: number;
}): Promise<ApiResult<ModerationQueueItem[]>> {
  const query = new URLSearchParams();
  if (filters.contentType) query.set('contentType', filters.contentType);
  if (filters.reason) query.set('reason', filters.reason);
  if (filters.cursor) query.set('cursor', filters.cursor);
  query.set('limit', String(filters.limit ?? 25));

  // A list. `cursor` is still sent because the endpoint accepts it, but nothing
  // comes back to page with, so the screen shows one `limit`-sized batch.
  return api<ModerationQueueItem[]>(`/community/moderation/queue?${query}`);
}

export interface ReportReason {
  code?: string;
  value?: string;
  label?: string;
  description?: string;
}

export async function reportReasons(): Promise<ApiResult<ReportReason[]>> {
  return api<ReportReason[]>('/community/reports/reasons', { revalidate: 300 });
}

// `POST /community/moderation/decisions` is gone (7 Nov 2026). It let staff act on
// any module's content with the report and the reason optional, and no notice or
// appeal. Every report here reaches a Trust case, and staff decide there.

/** Every decision ever made about one piece of content. */
export async function moderationHistory(
  contentType: string,
  contentId: string
): Promise<ApiResult<unknown>> {
  return api(`/community/moderation/history/${encodeURIComponent(contentType)}/${contentId}`);
}
