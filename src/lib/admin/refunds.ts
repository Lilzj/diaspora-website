import 'server-only';

import { api, type ApiResult } from './api';

/**
 * Members asking for their money back.
 *
 * <p>
 * <b>Approving refunds the payer in the same change.</b> The platform calls the
 * processor and attaches the refund before the request returns — there is no
 * second step, no draft, and no window in which an approved request is waiting
 * on one. A console that implied otherwise would get this queue worked twice.
 * </p>
 */

export interface Money {
  /** The figure to render. Derived from the minor units, never converted. */
  amount: number;
  currency: string;
  minorUnits: number;
  exponent: number;
  symbol: string | null;
}

export interface RefundRequest {
  refundRequestId: string;
  paymentIntentId: string;
  status: string;
  amount: Money;
  reason: string;
  /** What happened, in the member's own words. */
  note: string;
  decisionNote: string | null;
  refundId: string | null;
  requestedAt: string;
  decidedAt: string | null;
}

/** Requests waiting for somebody to answer. */
export async function pendingRefunds(): Promise<ApiResult<RefundRequest[]>> {
  return api<RefundRequest[]>('/financial/operations/refund-requests?take=50');
}

/**
 * Approves or rejects.
 *
 * <p>
 * The decision note is shown to the member, which is why a rejection without one
 * is refused here rather than at the platform: somebody who asked for their money
 * back and was told only "no" will ask again.
 * </p>
 */
export async function decideRefund(
  refundRequestId: string,
  approve: boolean,
  decisionNote?: string
): Promise<ApiResult<unknown>> {
  return api(`/financial/operations/refund-requests/${refundRequestId}/decide`, {
    method: 'POST',
    body: { approve, decisionNote: decisionNote || null },
  });
}

/** An amount, in the currency it was denominated in. Never converted. */
export function money(value: Money | null | undefined): string {
  if (!value) return '—';

  const figure = value.amount.toLocaleString('en-GB', {
    minimumFractionDigits: value.exponent,
    maximumFractionDigits: value.exponent,
  });

  return value.symbol ? `${value.symbol}${figure}` : `${figure} ${value.currency}`;
}
