import 'server-only';

import { api, type ApiResult } from './api';
import { type CountryDirectory } from './intelligence';

/**
 * The country pages, and whether a reader can see one.
 *
 * <p>
 * A country directory is the shelf a member lands on when they pick where they
 * are going. Publishing is a decision apart from writing: restoring an archived
 * country brings it back to the desk unpublished, so somebody has to look at it
 * again before readers do.
 * </p>
 */

export interface CountryDirectoryEntry {
  entryId?: string;
  key?: string;
  title?: string;
  isHidden?: boolean;
  order?: number;
}

export interface CountryDirectoryDetail {
  directoryId: string;
  countryCode: string;
  displayName: string;
  summary: string | null;
  primaryLanguage: string | null;
  languages: string[];
  isPublished: boolean;
  publishedAt: string | null;
  /** Optimistic concurrency token. Sent back on every write. */
  revision: number;
  entries: CountryDirectoryEntry[];
}

export type { CountryDirectory };

export async function countryDirectory(
  countryCode: string
): Promise<ApiResult<CountryDirectoryDetail>> {
  return api<CountryDirectoryDetail>(
    `/knowledge/admin/countries/${encodeURIComponent(countryCode)}?includeArchived=true`
  );
}

/** Makes the country visible to readers. */
export async function publishCountry(countryCode: string): Promise<ApiResult<unknown>> {
  return api(`/knowledge/admin/countries/${encodeURIComponent(countryCode)}/publish`, {
    method: 'POST',
  });
}

/** Takes it off the reader surface. The arrangement stays. */
export async function unpublishCountry(countryCode: string): Promise<ApiResult<unknown>> {
  return api(`/knowledge/admin/countries/${encodeURIComponent(countryCode)}/unpublish`, {
    method: 'POST',
  });
}

/** Retires a country entirely. Soft, so it can come back. */
export async function archiveCountry(countryCode: string): Promise<ApiResult<unknown>> {
  return api(`/knowledge/admin/countries/${encodeURIComponent(countryCode)}`, {
    method: 'DELETE',
  });
}

/**
 * Brings an archived country back to the desk.
 *
 * <p>
 * Unpublished, deliberately: publishing is a second decision, so a country that
 * was retired for a reason does not reappear in front of readers because somebody
 * undid the retirement.
 * </p>
 */
export async function restoreCountry(countryCode: string): Promise<ApiResult<unknown>> {
  return api(`/knowledge/admin/countries/${encodeURIComponent(countryCode)}/restore`, {
    method: 'POST',
  });
}
