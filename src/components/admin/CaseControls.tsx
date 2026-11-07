import { decideCase, secondReviewCase, takeCase } from '@/app/admin/cases/actions';
import { When } from '@/components/admin/Shell';
import {
  EMERGENCY_REASON_NAMES,
  MINIMUM_NOTE_LENGTH,
  MODERATION_REASONS,
  outcomeName,
  reasonName,
} from '@/lib/admin/moderation-reasons';
import type { TriageItem } from '@/lib/admin/trust';

/**
 * What a member of staff can do to one Trust case, right now, as the platform's
 * rules have it (7 Nov 2026).
 *
 * <p>
 * Used on the triage queue and on the case page, so the two say the same thing.
 * Each control is drawn only when the platform would accept it from this person:
 * a decision only from whoever holds the case, a second review only from somebody
 * other than the member of staff who acted. Where the console cannot tell — who
 * opened a case is not sent — the form is drawn and the platform's refusal is
 * shown as it comes back.
 * </p>
 *
 * <p>
 * <b>Nothing here says a removal happened when it was proposed.</b> A removal
 * needs a second member of staff, and until one confirms it the content is only
 * hidden pending review.
 * </p>
 */
export function CaseControls({
  item,
  userId,
  returnTo,
  compact = false,
}: {
  item: TriageItem;
  userId: string;
  returnTo: string;
  /** On the queue, the forms fold away so a page of cards stays a list. */
  compact?: boolean;
}) {
  const closed = item.status === 'Resolved';
  const mine = item.assignedModeratorId === userId;
  const awaitingSecond = item.secondReview !== 'None';
  const canDecide = !closed && item.awaitsDecision && item.secondReview !== 'RemovalProposal';
  const actedFirst = Boolean(item.firstDeciderId) && item.firstDeciderId === userId;

  return (
    <div className="divide-y divide-stone-100 border-t border-stone-100 bg-stone-50">
      {closed ? (
        <p className="px-5 py-3 text-sm text-stone-600">
          This case is closed: {outcomeName(item.currentOutcome).toLowerCase()}.
        </p>
      ) : (
        <form action={takeCase} className="flex flex-wrap items-center gap-3 px-5 py-3">
          <input type="hidden" name="itemId" value={item.itemId} />
          <input type="hidden" name="returnTo" value={returnTo} />

          {item.assignedModeratorId ? (
            <>
              <span className="text-sm text-stone-600">
                {mine ? 'You have this case.' : 'Another member of staff has this case.'}
              </span>
              {mine ? (
                <button
                  type="submit"
                  name="release"
                  value="yes"
                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                >
                  Put it back
                </button>
              ) : null}
            </>
          ) : (
            <button
              type="submit"
              name="release"
              value="no"
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
            >
              Take it
            </button>
          )}
        </form>
      )}

      {awaitingSecond && !closed ? (
        <Fold title={secondReviewTitle(item.secondReview)} compact={compact}>
          {actedFirst ? (
            <p className="text-sm text-stone-700">
              You made the decision being checked, or opened this case, so a different member of
              staff must do the second review.
              {item.secondReviewDueAt ? (
                <>
                  {' '}
                  It is due <When iso={item.secondReviewDueAt} />.
                </>
              ) : null}
            </p>
          ) : (
            <SecondReviewForm item={item} returnTo={returnTo} />
          )}
        </Fold>
      ) : null}

      {canDecide ? (
        <Fold title="Decide" compact={compact}>
          {mine ? (
            <DecideForm item={item} returnTo={returnTo} />
          ) : (
            <p className="text-sm text-stone-700">
              Take the case to decide it. The platform accepts a decision only from the member
              of staff who holds the case.
            </p>
          )}
        </Fold>
      ) : null}

      {!closed && !canDecide && !awaitingSecond && item.status === 'Appealed' ? (
        <p className="px-5 py-3 text-sm text-stone-600">
          Decided: <b>{outcomeName(item.currentOutcome).toLowerCase()}</b>. The owner appealed; the
          appeal is decided on the Appeals page.
        </p>
      ) : !closed && !canDecide && !awaitingSecond ? (
        <p className="px-5 py-3 text-sm text-stone-600">
          Decided: <b>{outcomeName(item.currentOutcome).toLowerCase()}</b>. It changes now only if
          the owner asks for a review or appeals
          {item.appealDeadline ? (
            <>
              {' '}
              (appeal window ends <When iso={item.appealDeadline} />)
            </>
          ) : null}
          .
        </p>
      ) : null}
    </div>
  );
}

function secondReviewTitle(kind: string): string {
  switch (kind) {
    case 'RemovalProposal':
      return 'Second review — a removal to confirm';
    case 'EmergencyHide':
      return 'Second review — an emergency hide to check';
    case 'StaffInitiated':
      return 'Second review — a case staff opened to check';
    default:
      return 'Second review';
  }
}

function Fold({
  title,
  compact,
  children,
}: {
  title: string;
  compact: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={!compact} className="group px-5 py-3">
      <summary className="cursor-pointer text-xs font-black uppercase tracking-wider text-stone-500">
        {title}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}

const FIELD =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800';
const LABEL = 'block text-xs font-bold uppercase tracking-wider text-stone-500';

function ReasonPicker({ defaultValue }: { defaultValue: string | null }) {
  const known = MODERATION_REASONS.some((reason) => reason.code === defaultValue);

  return (
    <label className={LABEL}>
      Reason
      <select name="reasonCode" required defaultValue={known ? (defaultValue ?? '') : ''} className={FIELD}>
        <option value="" disabled>
          Choose…
        </option>
        {MODERATION_REASONS.map((reason) => (
          <option key={reason.code} value={reason.code}>
            {reason.name}
            {reason.emergency ? ' · emergency' : ''} — the owner reads “{reason.label}”
          </option>
        ))}
      </select>
    </label>
  );
}

function NoteField({ hint }: { hint: string }) {
  return (
    <label className={LABEL}>
      Note — at least {MINIMUM_NOTE_LENGTH} characters
      <textarea
        name="note"
        required
        minLength={MINIMUM_NOTE_LENGTH}
        maxLength={1000}
        rows={2}
        className={FIELD}
        placeholder={hint}
      />
    </label>
  );
}

function DecideForm({ item, returnTo }: { item: TriageItem; returnTo: string }) {
  const hiddenNow = item.currentOutcome === 'HidePendingReview' || item.currentOutcome === 'Remove';
  const reopenedByOwner = Boolean(item.reviewRequestedAt);
  const noActionAllowed = !(reopenedByOwner && !item.hiddenAutomatically);

  const outcomes: { value: string; name: string; blurb: string }[] = [
    ...(noActionAllowed
      ? [
          {
            value: 'NoAction',
            name: 'No action',
            blurb: item.hiddenAutomatically
              ? 'Found to be fine. The platform hid it automatically, so it goes back up.'
              : 'Found to be fine. Any automatic flag comes off, and the case closes.',
          },
        ]
      : []),
    {
      value: 'HidePendingReview',
      name: hiddenNow ? 'Keep it hidden pending review' : 'Hide pending review',
      blurb: 'Out of public view. The owner can fix it and ask for a review.',
    },
    {
      value: 'Remove',
      name: 'Propose removal',
      blurb:
        'A proposal, not a removal: a second member of staff must confirm it. Until then it is hidden pending review.',
    },
    ...(hiddenNow
      ? [{ value: 'Restore', name: 'Restore', blurb: 'Put it back as it was, and close the case.' }]
      : []),
  ];

  return (
    <form action={decideCase} className="space-y-3">
      <input type="hidden" name="itemId" value={item.itemId} />
      <input type="hidden" name="returnTo" value={returnTo} />

      {reopenedByOwner ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          The owner asked for this to be looked at again <When iso={item.reviewRequestedAt} />.
          {noActionAllowed ? '' : ' Restore it, keep it hidden, or propose its removal.'}
        </p>
      ) : null}

      <fieldset>
        <legend className={LABEL}>Decision</legend>
        <div className="mt-1.5 space-y-1.5">
          {outcomes.map((outcome) => (
            <label
              key={outcome.value}
              className="flex cursor-pointer gap-3 rounded-lg border border-stone-200 bg-white px-3 py-2 transition hover:border-stone-300 has-checked:border-amber-400 has-checked:bg-amber-50"
            >
              <input type="radio" name="outcome" value={outcome.value} required className="mt-0.5 h-4 w-4" />
              <span>
                <span className="block text-sm font-bold text-stone-900">{outcome.name}</span>
                <span className="block text-xs text-stone-600">{outcome.blurb}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <ReasonPicker defaultValue={item.reasonCode} />
      <NoteField hint="What you found, in words the owner can act on. They read this." />

      <p className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs leading-relaxed text-stone-600">
        <b className="text-stone-800">A second member of staff must confirm a removal.</b> Choosing
        it records a proposal; the content is hidden pending review meanwhile and comes down only
        when somebody else confirms. Hiding for an emergency reason ({EMERGENCY_REASON_NAMES})
        takes effect at once and is checked by a second member of staff within 24 hours.
      </p>

      <button
        type="submit"
        className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
      >
        Record the decision
      </button>
    </form>
  );
}

function SecondReviewForm({ item, returnTo }: { item: TriageItem; returnTo: string }) {
  const hiddenNow = item.currentOutcome === 'HidePendingReview' || item.currentOutcome === 'Remove';

  return (
    <form action={secondReviewCase} className="space-y-3">
      <input type="hidden" name="itemId" value={item.itemId} />
      <input type="hidden" name="kind" value={item.secondReview} />
      <input type="hidden" name="returnTo" value={returnTo} />

      {item.secondReview === 'RemovalProposal' ? (
        <div className="rounded-lg border border-coral-300 bg-white px-3 py-2 text-sm text-stone-800">
          <p>
            <b>Another member of staff proposed removing this</b> for{' '}
            <b>{reasonName(item.proposedReasonCode).toLowerCase()}</b>. It is hidden pending review
            until you decide.
          </p>
          {item.proposedNote ? (
            <p className="mt-1.5 border-l-2 border-stone-200 pl-3 text-stone-700">{item.proposedNote}</p>
          ) : null}
          <p className="mt-1.5 text-xs text-stone-600">
            Confirming takes it down and opens the owner&apos;s 14-day appeal window. Declining puts
            your choice in its place.
          </p>
        </div>
      ) : item.secondReview === 'EmergencyHide' ? (
        <p className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-stone-800">
          One member of staff hid this at once for an emergency reason. Confirm the hide, or
          overrule it — overruling restores the content and closes the case.
        </p>
      ) : (
        <div className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-stone-800">
          <p>
            A member of staff opened this case with no report.{' '}
            {item.currentOutcome
              ? 'Confirm it, and the decision on it stands; overrule it, and '
              : 'Confirm it, and it stays in the queue for a decision; overrule it, and '}
            {hiddenNow ? 'the content is restored and ' : ''}the case closes.
          </p>
          {item.openingNote ? (
            <p className="mt-1.5 border-l-2 border-stone-200 pl-3 text-stone-700">{item.openingNote}</p>
          ) : null}
        </div>
      )}

      {item.secondReviewDueAt ? (
        <p className="text-xs text-stone-500">
          Due <When iso={item.secondReviewDueAt} />.
        </p>
      ) : null}

      {item.secondReview === 'RemovalProposal' ? (
        <label className={LABEL}>
          If you decline, instead
          <select name="instead" defaultValue="HidePendingReview" className={FIELD}>
            <option value="HidePendingReview">Keep it hidden pending review</option>
            <option value="Restore">Restore it</option>
            <option value="NoAction">No action — it was fine (restores it)</option>
          </select>
        </label>
      ) : null}

      <NoteField hint="Why you agree or disagree. Recorded with your review." />

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          name="confirm"
          value="yes"
          className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
        >
          {item.secondReview === 'RemovalProposal' ? 'Confirm the removal' : 'Confirm'}
        </button>
        <button
          type="submit"
          name="confirm"
          value="no"
          className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
        >
          {item.secondReview === 'RemovalProposal' ? 'Decline the removal' : 'Overrule'}
        </button>
      </div>
    </form>
  );
}

/** What just happened to a case, in the words the platform's answer supports. */
const NOTICES: Record<string, string> = {
  taken: 'You have this case.',
  released: 'Put back in the queue.',
  opened:
    'Case opened. Nothing has been done to the content yet. A second member of staff must check the case within 7 days; take it to decide.',
  'already-open': 'A case was already open for this content, so you are on it rather than a new one.',
  'no-action': 'Recorded: no action. The case is closed.',
  hidden: 'Recorded: hidden pending review. The owner can fix it and ask for a review.',
  'hidden-emergency':
    'Recorded: hidden pending review. Because the reason is an emergency one, a second member of staff must check it within 24 hours.',
  'removal-proposed':
    'Removal proposed — a second member of staff must confirm it. Until then the content is hidden pending review, not removed.',
  restored: 'Recorded: restored. The case is closed.',
  'removal-confirmed': 'Removal confirmed. The content is down, and the owner’s appeal window is open.',
  'removal-declined-HidePendingReview': 'Removal declined. It stays hidden pending review.',
  'removal-declined-Restore': 'Removal declined. The content is restored and the case is closed.',
  'removal-declined-NoAction': 'Removal declined: no action. The content is restored and the case is closed.',
  'second-confirmed': 'Second review recorded: confirmed.',
  'second-overruled': 'Second review recorded: overruled.',
};

export function CaseNotice({ error, done }: { error?: string; done?: string }) {
  return (
    <>
      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done && NOTICES[done] ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {NOTICES[done]}
        </p>
      ) : null}
    </>
  );
}
