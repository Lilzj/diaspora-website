import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The words the platform sends, and how they land.
 *
 * <p>
 * Two surfaces that belong together: the template catalogue is what members will
 * read, and the analytics are what happened when they did. A wording that nobody
 * opens is a template problem; a channel nobody receives on is a delivery one,
 * and telling them apart is what the split by channel is for.
 * </p>
 */

export interface TemplateLocalization {
  language: string;
  title: string;
  body: string;
  shortBody: string | null;
  format: string;
}

export interface NotificationTemplate {
  id: string;
  key: string;
  version: number;
  categoryKey: string;
  priority: string;
  status: string;
  defaultLanguage: string;
  description: string | null;
  retentionDays: number | null;
  publishedAt: string | null;
  localizations: TemplateLocalization[];
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
  totalCount: number | null;
}

/**
 * The three states a template can be in.
 *
 * <p>
 * Deactivating is reversible and deleting is not offered, because a notification
 * already sent still renders from the version it captured — a template is a
 * historical record as much as a setting.
 * </p>
 */
export const TEMPLATE_STATUSES = ['Published', 'Draft', 'Deactivated'] as const;

export async function templates(
  status?: string,
  search?: string
): Promise<ApiResult<CursorPage<NotificationTemplate>>> {
  const query = new URLSearchParams({ limit: '50' });
  if (status) query.set('status', status);
  if (search) query.set('search', search);

  return api<CursorPage<NotificationTemplate>>(`/notifications/templates?${query}`);
}

/** Makes a template usable, and retires the version it replaces. */
export async function publishTemplate(templateId: string): Promise<ApiResult<unknown>> {
  return api(`/notifications/templates/${templateId}/publish`, { method: 'POST' });
}

/** Retires a template. Messages already sent are untouched. */
export async function deactivateTemplate(templateId: string): Promise<ApiResult<unknown>> {
  return api(`/notifications/templates/${templateId}/deactivate`, { method: 'POST' });
}

export interface AnalyticsBreakdown {
  key: string;
  queued: number;
  delivered: number;
  opened: number;
  clicked: number;
  failed: number;
  deliveryRate: number;
  openRate: number;
  clickThroughRate: number;
}

export interface NotificationAnalytics {
  from: string;
  to: string;
  created: number;
  queued: number;
  delivered: number;
  opened: number;
  clicked: number;
  failed: number;
  suppressed: number;
  retries: number;
  deliveryRate: number;
  openRate: number;
  failureRate: number;
  averageMinutesToOpen: number;
  byChannel: AnalyticsBreakdown[];
  byCategory: AnalyticsBreakdown[];
  byTemplate: AnalyticsBreakdown[];
  /** True when the row cap was hit, so the window shown is narrower than asked for. */
  isTruncated: boolean;
}

export async function notificationAnalytics(
  days = 7
): Promise<ApiResult<NotificationAnalytics>> {
  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);
  const iso = (at: Date) => at.toISOString().slice(0, 10);

  return api<NotificationAnalytics>(
    `/notifications/analytics?from=${iso(from)}&to=${iso(to)}`
  );
}

export interface DeliveryRecord {
  id: string;
  channel: string;
  status: string;
  deliverAfter: string;
  nextAttemptAt: string | null;
  attemptCount: number;
  lastAttemptAt: string | null;
  completedAt: string | null;
  reasonCode: string | null;
}

export interface DeliveryAttempt {
  id: string;
  channel: string;
  attemptNumber: number;
  succeeded: boolean;
  reasonCode: string | null;
  detail: string | null;
  attemptedAt: string;
}

/**
 * What happened to one message, per channel and per attempt.
 *
 * <p>
 * <b>There is no queue of failed deliveries.</b> This route takes a notification
 * identifier, and nothing in the platform lists the failures — so it answers
 * "what happened to this one" and never "what is broken". The rates on the
 * analytics page are the standing signal; this is the follow-up once one of them
 * has gone bad.
 * </p>
 *
 * <p>
 * The words are redacted at the platform. A delivery record says whether a
 * message arrived, never what it said.
 * </p>
 */
export async function deliveries(
  notificationId: string
): Promise<ApiResult<{ deliveries: DeliveryRecord[]; attempts: DeliveryAttempt[] }>> {
  return api<{ deliveries: DeliveryRecord[]; attempts: DeliveryAttempt[] }>(
    `/notifications/${notificationId}/deliveries`
  );
}

/** Asks for one more attempt on a channel that failed. */
export async function retryDelivery(
  notificationId: string,
  channel: string
): Promise<ApiResult<unknown>> {
  return api(`/notifications/${notificationId}/deliveries/${channel}/retry`, { method: 'POST' });
}

/** A rate the platform sends as 0–1, as a reader expects it. */
export function percent(rate: number): string {
  if (!Number.isFinite(rate)) return '—';

  return `${(rate * 100).toFixed(1)}%`;
}
