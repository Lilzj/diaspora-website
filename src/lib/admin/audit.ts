import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The stored audit trail (7 November 2026).
 *
 * <p>
 * Until then the backend's "audit" was a log line: no table, an empty entity id,
 * no reason, and a line written even when the action failed. It is now a table,
 * written only when an action succeeds, with who acted, on what, and the reason
 * they gave. Administrators read it here; moderators cannot, since most of it is
 * the record of their own decisions.
 * </p>
 */
export interface AuditRecord {
  id: string;
  occurredAt: string;
  actorUserId: string | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  reason: string | null;
  detail: string | null;
  correlationId: string | null;
}

export interface AuditFilter {
  entityId?: string;
  actorUserId?: string;
  action?: string;
}

export async function auditTrail(filter: AuditFilter): Promise<ApiResult<AuditRecord[]>> {
  const search = new URLSearchParams({ limit: '100' });
  if (filter.entityId) search.set('entityId', filter.entityId);
  if (filter.actorUserId) search.set('actorUserId', filter.actorUserId);
  if (filter.action) search.set('action', filter.action);

  return api<AuditRecord[]>(`/platform/audit?${search}`);
}
