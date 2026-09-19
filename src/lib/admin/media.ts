import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Files a scanner refused, and the decision to let one through.
 *
 * <p>
 * Releasing a quarantine overrides a security control, so the platform requires a
 * reason and records it. The reason is not paperwork: it is the only thing that
 * will explain, months later, why a flagged file is live.
 * </p>
 */

export interface QuarantinedMedia {
  mediaId: string;
  fileName: string;
  contentType: string;
  kind: string;
  sizeBytes: number;
  uploadedBy: string;
  scanStatus: string;
  scanner: string | null;
  threatName: string | null;
  scannedAt: string | null;
  ownerType: string;
  ownerId: string | null;
  createdAt: string;
}

export async function quarantine(): Promise<ApiResult<QuarantinedMedia[]>> {
  return api<QuarantinedMedia[]>('/media/quarantine?limit=50');
}

/** Lets a flagged file through. Always audited; the reason is required. */
export async function releaseQuarantine(
  mediaId: string,
  reason: string
): Promise<ApiResult<unknown>> {
  return api(`/media/${mediaId}/quarantine/release`, { method: 'POST', body: { reason } });
}

/** Runs processing again — after a codec was deployed, or a fix landed. */
export async function requeueProcessing(mediaId: string): Promise<ApiResult<unknown>> {
  return api(`/media/${mediaId}/processing/requeue`, { method: 'POST' });
}

/** Bytes, as somebody reads them. */
export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
