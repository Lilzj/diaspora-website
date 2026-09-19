import 'server-only';

import { api, type ApiResult } from './api';

/**
 * The route somebody is walked through when they arrive somewhere new.
 *
 * <p>
 * A learning path is an ordered set of guides with some steps marked required,
 * so "you have done the things that matter" is a claim the platform can make
 * rather than a feeling. Withdrawing one keeps the steps: they record what the
 * advice was at the time, which matters when somebody followed it.
 * </p>
 */

export interface LearningPath {
  learningPathId: string;
  key: string;
  countryCode: string;
  title: string;
  description: string | null;
  language: string | null;
  /** `draft`, `published` or `archived` — lower case, unlike most of the platform. */
  status: string;
  stepCount: number;
  /** Steps that count towards completion. */
  requiredStepCount: number;
}

export async function learningPaths(countryCode: string): Promise<ApiResult<LearningPath[]>> {
  return api<LearningPath[]>(
    `/knowledge/countries/${encodeURIComponent(countryCode)}/paths`
  );
}

/**
 * Moves a path through its lifecycle.
 *
 * <p>
 * Three routes rather than one status field, which is the platform's shape:
 * <code>publish</code> puts it in front of newcomers, <code>archive</code>
 * withdraws it, and <code>restore</code> brings it back <b>as a draft</b> —
 * republishing is a second decision, the same rule the country directory keeps.
 * </p>
 */
export async function movePath(
  countryCode: string,
  key: string,
  action: 'publish' | 'archive' | 'restore'
): Promise<ApiResult<unknown>> {
  return api(
    `/knowledge/admin/countries/${encodeURIComponent(countryCode)}/paths/${encodeURIComponent(key)}/${action}`,
    { method: 'POST' }
  );
}
