'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import type { RefusedAnswer } from '@/components/admin/AppealForm';
import { APPEAL_DECISIONS, reviewAppeal } from '@/lib/admin/trust';

/**
 * Answers an appeal, from the queue or from the appeal's own page, and goes on to
 * the queue.
 *
 * <p>
 * A refusal goes back to the form, and not through the address as it does
 * elsewhere in the console. That would draw the page again, and with it read the
 * appeal again, which the platform records each time. It would also lose what the
 * reviewer wrote.
 * </p>
 */
export async function answerAppeal(
  _previous: RefusedAnswer | null,
  formData: FormData
): Promise<RefusedAnswer> {
  const appealId = String(formData.get('appealId') ?? '');
  const decision = String(formData.get('decision') ?? '');
  // A browser counts a line break as one character and sends two, so a text that filled the field was refused.
  const explanation = String(formData.get('explanation') ?? '').replace(/\r\n/g, '\n').trim();

  if (!APPEAL_DECISIONS.some((known) => known === decision)) {
    return { error: 'Choose a decision.', decision: '', explanation };
  }

  // The platform requires an explanation and the member is shown it. An appeal
  // answered with silence is the thing appeals exist to stop.
  if (!explanation) {
    return { error: 'Write the explanation — the member reads it.', decision, explanation };
  }

  const outcome = await reviewAppeal(appealId, decision, explanation);

  if (!outcome.ok) return { error: outcome.message, decision, explanation };

  revalidatePath('/admin/appeals');

  // Back to the list as it was filtered.
  const query = new URLSearchParams(String(formData.get('filters') ?? ''));
  query.set('done', decision === 'Escalate' ? 'escalated' : 'answered');

  redirect(`/admin/appeals?${query}`);
}
