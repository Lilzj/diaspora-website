'use client';

import { useActionState } from 'react';

import { answerAppeal } from '@/app/admin/appeals/actions';
import type { APPEAL_DECISIONS } from '@/lib/admin/trust';

/** Why the platform did not take an answer, with the answer, so that nobody has to write it again. */
export interface RefusedAnswer {
  error: string;
  decision: string;
  explanation: string;
}

/** What each decision means, said where it is chosen. */
const MEANING: Record<(typeof APPEAL_DECISIONS)[number], string> = {
  Approve: 'the member is right',
  Reject: 'the decision stands',
  Escalate: 'leave it for somebody more senior',
};

const LABEL = 'block text-xs font-bold uppercase tracking-wider text-stone-500';

/**
 * The form that answers an appeal, on the queue and on the appeal's own page, so
 * the two say the same thing about who reads the explanation.
 *
 * <p>
 * Since 7 November 2026 the platform notifies the member of an approval and of a
 * refusal, with the explanation in the message. An escalation sends nothing, but
 * its words are kept with the appeal, which is the member's to read.
 * </p>
 */
export function AppealForm({
  appealId,
  filters = '',
}: {
  appealId: string;
  /** How the queue is filtered, as a query, so an answer leads back to the same list. */
  filters?: string;
}) {
  const [refused, answer, sending] = useActionState(answerAppeal, null);

  return (
    <form action={answer} className="space-y-3 bg-stone-50 px-5 py-4">
      <input type="hidden" name="appealId" value={appealId} />
      <input type="hidden" name="filters" value={filters} />

      <label className={LABEL}>
        Decision
        {/* Keyed, because a select keeps the default it was first drawn with. */}
        <select
          key={refused?.decision}
          name="decision"
          required
          defaultValue={refused?.decision ?? ''}
          className="mt-1 block max-w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
        >
          <option value="" disabled>
            Choose…
          </option>
          {Object.entries(MEANING).map(([value, meaning]) => (
            <option key={value} value={value}>
              {value} — {meaning}
            </option>
          ))}
        </select>
      </label>

      <label className={LABEL}>
        Explanation — the member reads it
        <textarea
          name="explanation"
          rows={3}
          required
          maxLength={2000}
          defaultValue={refused?.explanation}
          className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium normal-case tracking-normal text-stone-800"
          placeholder="What was reconsidered, and what the outcome is. Up to 2,000 characters."
        />
      </label>

      <p className="text-xs leading-relaxed text-stone-600">
        Approve and Reject are sent to the member with your explanation. Escalate keeps the appeal
        in the queue and sends them nothing, but they can still read what you wrote.
      </p>

      {refused ? (
        <p
          role="alert"
          className="rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {refused.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800 disabled:opacity-60"
      >
        Answer this appeal
      </button>
    </form>
  );
}
