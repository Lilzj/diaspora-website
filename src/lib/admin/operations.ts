import 'server-only';

import { api, type ApiResult } from './api';

/**
 * What the platform is doing right now.
 *
 * <p>
 * Read-only here, deliberately. Turning a flag off, engaging the kill switch and
 * replaying a dead letter all exist and all need a second permission; none of
 * them belongs behind a button somebody might find while looking for a number.
 * </p>
 */

export interface ModuleHealthResult {
  name: string;
  module: string;
  dimension: string;
  state: string;
  description: string;
  duration: string;
  error: string | null;
}

export interface PlatformHealth {
  state: string;
  instance: string;
  checkedAt: string;
  totalDuration: string;
  results: ModuleHealthResult[];
}

export async function health(): Promise<ApiResult<PlatformHealth>> {
  return api<PlatformHealth>('/platform/operations/health');
}

export interface Worker {
  name: string;
  module: string;
  lifecycle: string;
  startedAt: string | null;
  lastRunAt: string | null;
  lastSuccessAt: string | null;
  consecutiveFailures: number;
  totalRuns: number;
  itemsProcessed: number;
  lastError: string | null;
  concurrency: number;
}

export async function workers(): Promise<ApiResult<Worker[]>> {
  return api<Worker[]>('/platform/operations/workers');
}

export interface FeatureFlag {
  name: string;
  module: string;
  description: string;
  defaultState: boolean;
  updatedAt: string;
  updatedBy: string | null;
}

export async function featureFlags(): Promise<ApiResult<FeatureFlag[]>> {
  return api<FeatureFlag[]>('/platform/operations/feature-flags');
}

export interface KillSwitch {
  isEngaged: boolean;
  engagedAt: string | null;
  engagedBy: string | null;
  reason: string | null;
}

export async function killSwitch(): Promise<ApiResult<KillSwitch>> {
  return api<KillSwitch>('/platform/operations/kill-switch');
}

export interface OutboxStatistics {
  pending: number;
  claimed: number;
  /** Pending messages that have already failed once. A backlog of refusals. */
  retrying: number;
  delivered: number;
  deadLettered: number;
  oldestPendingSeconds: number;
  oldestPendingAt: string | null;
  observedAt: string;
  byModule: { module: string; pending: number; deadLettered: number }[];
}

export async function outbox(): Promise<ApiResult<OutboxStatistics>> {
  return api<OutboxStatistics>('/platform/outbox/statistics');
}

/** Seconds into something a person reads without doing arithmetic. */
export function duration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'none waiting';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
  if (seconds < 86_400) return `${(seconds / 3600).toFixed(1)} hours`;

  return `${(seconds / 86_400).toFixed(1)} days`;
}
