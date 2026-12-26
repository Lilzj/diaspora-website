'use client';

import { useActionState, useEffect, useRef, useState } from 'react';

import { decideCreatorApplication } from '@/app/admin/creator-applications/actions';
import {
  MAX_REASON_LENGTH,
  MAX_REQUESTS,
  MAX_REQUEST_LENGTH,
  waitingState,
  type CreatorDecision,
} from '@/lib/admin/creator-decisions';

/** What each decision is called, what it does to the creator, and what the button then says. */
const MEANING: Record<
  CreatorDecision,
  { name: string; blurb: string; onAppeal?: string; button: string }
> = {
  review: {
    name: 'Take it up',
    blurb:
      'The first step before it can be approved or refused. The creator sees that it is under review, and is sent nothing.',
    button: 'Take it up',
  },
  'more-information': {
    name: 'Ask for more',
    blurb:
      'It goes back to the creator with what you need, and leaves this list until they answer.',
    button: 'Send it back to the creator',
  },
  approve: {
    name: 'Approve',
    blurb: 'They are a verified creator for a year.',
    onAppeal: 'The creator is right. They are a verified creator for a year.',
    button: 'Approve, and tell the creator',
  },
  reject: {
    name: 'Refuse',
    blurb: 'They can appeal if they never have before. A different reviewer then decides.',
    onAppeal: 'The refusal stands. They cannot appeal again.',
    button: 'Refuse, and tell the creator',
  },
  suspend: {
    name: 'Suspend',
    blurb:
      'They cannot be verified, apply again or appeal, and nothing in the console lifts it. They can still publish.',
    button: 'Suspend, and tell the creator',
  },
};

const LABEL = 'block text-xs font-black uppercase tracking-wider text-stone-500';
const FIELD =
  'mt-1.5 block w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-medium normal-case tracking-normal text-stone-800';
const HINT = 'text-xs leading-relaxed text-stone-600';

/**
 * The decision on a creator's application.
 *
 * <p>
 * It offers what the platform allows from the state the application is in, and then
 * asks only for what that decision needs. A field that does not apply is switched
 * off as well as hidden, so that it is neither sent nor able to hold the form up.
 * </p>
 */
export function CreatorDecisionForm({
  applicationId,
  state,
  earliest,
  filter,
}: {
  applicationId: string;
  state: string;
  /** The first day the creator can be asked to answer by. From the server, so both agree on today. */
  earliest: string;
  /** The state the list was narrowed to, so that a decision leads back to the same list. */
  filter?: string;
}) {
  const [refused, decide, sending] = useActionState(decideCreatorApplication, null);
  const [chosen, setChosen] = useState('');
  const [reason, setReason] = useState('');
  const [requests, setRequests] = useState(['']);
  const [respondBy, setRespondBy] = useState('');

  const form = useRef<HTMLFormElement>(null);

  // One may be chosen before this runs: by a quick click, or by a browser that puts it back after a reload.
  useEffect(() => {
    const decisions = form.current?.elements.namedItem('decision');

    if (decisions instanceof RadioNodeList) setChosen(decisions.value);
  }, []);

  const asking = chosen === 'more-information';
  const mustExplain = chosen === 'reject' || chosen === 'suspend';
  const mayExplain = mustExplain || chosen === 'approve';

  return (
    <form ref={form} action={decide} className="space-y-5 px-5 py-5">
      <input type="hidden" name="applicationId" value={applicationId} />
      <input type="hidden" name="filter" value={filter ?? ''} />

      <fieldset>
        <legend className={LABEL}>Outcome</legend>
        <div className="mt-2 space-y-2">
          {waitingState(state)?.decisions.map((value) => (
            <label
              key={value}
              className="flex cursor-pointer gap-3 rounded-xl border border-stone-200 px-3.5 py-2.5 transition hover:border-stone-300 hover:bg-stone-50 has-checked:border-amber-400 has-checked:bg-amber-50"
            >
              {/* The default and not `checked`: React resets the form once its action has run, and
                  a radio goes back to its default. */}
              <input
                type="radio"
                name="decision"
                value={value}
                required
                defaultChecked={chosen === value}
                onChange={() => setChosen(value)}
                className="mt-0.5 h-4 w-4 shrink-0"
              />
              <span>
                <span className="block text-sm font-bold text-stone-900">
                  {MEANING[value].name}
                </span>
                <span className="block text-xs leading-relaxed text-stone-600">
                  {(state === 'AppealPending' && MEANING[value].onAppeal) || MEANING[value].blurb}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset hidden={!asking} disabled={!asking} className="space-y-4">
        {requests.map((request, index) => (
          <label key={index} className={LABEL}>
            {index === 0
              ? 'What you need — the creator reads it'
              : `Something else you need (${index + 1} of at most ${MAX_REQUESTS})`}
            <textarea
              name="request"
              rows={2}
              required={index === 0}
              maxLength={MAX_REQUEST_LENGTH}
              autoFocus={index > 0}
              value={request}
              onChange={(event) => setRequests(requests.with(index, event.target.value))}
              className={FIELD}
            />
          </label>
        ))}

        {requests.length < MAX_REQUESTS ? (
          <button
            type="button"
            onClick={() => setRequests([...requests, ''])}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
          >
            Ask for something else as well
          </button>
        ) : null}

        <label className={LABEL}>
          Answer by — optional
          <input
            type="date"
            name="respondBy"
            min={earliest}
            value={respondBy}
            onChange={(event) => setRespondBy(event.target.value)}
            className={`${FIELD} max-w-48`}
          />
        </label>

        <p className={HINT}>
          One thing in each box, up to {MAX_REQUEST_LENGTH.toLocaleString('en-GB')} characters. An
          empty box is not sent. The creator is shown the day, but nothing happens by itself when
          it has passed.
        </p>
      </fieldset>

      <fieldset hidden={!mayExplain} disabled={!mayExplain} className="space-y-2">
        <label className={LABEL}>
          {mustExplain ? 'Reason — the creator reads it' : 'Message — optional, the creator reads it'}
          <textarea
            name="reason"
            rows={5}
            required={mustExplain}
            maxLength={MAX_REASON_LENGTH}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={FIELD}
          />
        </label>
        <p className={HINT}>
          Up to {MAX_REASON_LENGTH.toLocaleString('en-GB')} characters. The message that is sent
          holds the first 1,000, and the creator&apos;s page in the app shows all of it.
        </p>
      </fieldset>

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
        className="w-full rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-stone-800 disabled:opacity-60"
      >
        {chosen ? MEANING[chosen as CreatorDecision].button : 'Record this decision'}
      </button>
    </form>
  );
}
