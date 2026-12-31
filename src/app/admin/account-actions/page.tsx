import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { RequiredWhen } from '@/components/admin/RequiredWhen';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import {
  PROPOSAL_KINDS,
  PROPOSAL_STATUSES,
  accountActions,
  adoptAccountAction,
  confirmAccountAction,
  declineAccountAction,
  withdrawAccountAction,
  type AccountActionProposal,
} from '@/lib/admin/account-actions';
import { requirePermission } from '@/lib/admin/guard';
import { MINIMUM_NOTE_LENGTH, reasonName } from '@/lib/admin/moderation-reasons';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Account actions' };

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Account actions waiting for a second member of staff (7 Nov 2026).
 *
 * <p>
 * Suspending, closing and reopening an account, and granting Admin or
 * SuperAdmin, are proposed on the members page and decided here by somebody
 * else. Confirming carries the action out; declining leaves the account alone
 * and tells the proposer why; the proposer may withdraw.
 * </p>
 *
 * <p>
 * <b>Some arrive with nobody behind them.</b> After a member's third strike the
 * platform raises a suspension itself and names the case that raised it. A member
 * of staff adopts it — their note replaces the platform's and is what the member
 * reads — and a different member of staff confirms it. Until then it can be
 * declined but not confirmed.
 * </p>
 *
 * <p>
 * The console offers each control to whoever the platform would accept it from
 * as far as it can tell — the proposer cannot confirm, only the proposer can
 * withdraw. Rank and permission it cannot tell, so those refusals are shown as
 * the platform words them.
 * </p>
 */
export default async function AccountActionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; user?: string; error?: string; done?: string }>;
}) {
  const { status, user, error, done } = await searchParams;
  const active = PROPOSAL_STATUSES.includes(status as (typeof PROPOSAL_STATUSES)[number])
    ? (status as string)
    : status === 'all'
      ? undefined
      : 'Pending';
  const userId = user && GUID.test(user) ? user : undefined;

  const { session, permitted } = await requirePermission('readAnyUser', '/admin/account-actions');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Account actions" />
        <Failure status={403} message="Your account does not hold identity:users:read." />
      </>
    );
  }

  const result = await accountActions({ status: active, userId, limit: 100 });

  const here = `/admin/account-actions?${new URLSearchParams({
    status: active ?? 'all',
    ...(userId ? { user: userId } : {}),
  })}`;

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`${here}&error=${encodeURIComponent(message)}`);

    const id = String(formData.get('id') ?? '');
    const intent = String(formData.get('intent') ?? '');
    const note = String(formData.get('note') ?? '').trim();

    if (!GUID.test(id)) back('That is not a proposal.');

    if (intent === 'decline' && !note) back('Declining needs a note: the proposer reads why.');

    if (intent === 'adopt' && note.length < MINIMUM_NOTE_LENGTH) {
      back(
        `Adopting needs a note of at least ${MINIMUM_NOTE_LENGTH} characters. It replaces the platform's, and the member reads it.`
      );
    }

    const outcome =
      intent === 'confirm'
        ? await confirmAccountAction(id, note)
        : intent === 'decline'
          ? await declineAccountAction(id, note)
          : intent === 'withdraw'
            ? await withdrawAccountAction(id, note)
            : intent === 'adopt'
              ? await adoptAccountAction(id, note)
              : null;

    if (!outcome) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/account-actions');
    revalidatePath('/admin/members');

    // Say what the platform's answer says, not what was asked for.
    const after = outcome!.ok ? outcome!.data?.status : undefined;
    const said =
      intent === 'confirm' && after !== 'Confirmed'
        ? 'recorded'
        : intent === 'decline' && after !== 'Declined'
          ? 'recorded'
          : intent === 'withdraw' && after !== 'Withdrawn'
            ? 'recorded'
            : intent;

    redirect(`${here}&done=${said}`);
  }

  return (
    <>
      <PageHeader
        title="Account actions"
        lead="Suspensions, closures, reopenings and Admin grants one member of staff proposed. Nothing happens to the account until a different member of staff confirms."
      >
        <Link
          href="/admin/members"
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
        >
          Members
        </Link>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        {[...PROPOSAL_STATUSES, 'all'].map((entry) => {
          const selected = (active ?? 'all') === entry;
          const query = new URLSearchParams({ status: entry, ...(userId ? { user: userId } : {}) });

          return (
            <a
              key={entry}
              href={`/admin/account-actions?${query}`}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
                selected
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {entry === 'all' ? 'Everything' : entry}
            </a>
          );
        })}
        {userId ? (
          <a
            href={`/admin/account-actions?status=${active ?? 'all'}`}
            className="text-sm font-bold text-amber-700 underline-offset-2 hover:underline"
          >
            Every account, not just <code className="text-xs">{userId}</code>
          </a>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done && DONE[done] ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {DONE[done]}
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty
          title={active === 'Pending' ? 'Nothing waiting' : 'Nothing here'}
          detail={
            active === 'Pending'
              ? 'No account action is waiting for a second member of staff.'
              : 'No proposal matches this filter.'
          }
        />
      ) : (
        <div className="space-y-4">
          {result.data.map((proposal) => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              userId={session.userId}
              action={decide}
            />
          ))}
        </div>
      )}
    </>
  );
}

const DONE: Record<string, string> = {
  confirm: 'Confirmed. The platform carried the action out.',
  decline: 'Declined. Nothing was done to the account, and the proposer can read why.',
  withdraw: 'Withdrawn. Nothing was done to the account.',
  adopt:
    'Adopted — the suspension is now your proposal, with your note. A different member of staff must confirm it.',
  recorded: 'Recorded. Its status is under Everything.',
};

function ProposalCard({
  proposal,
  userId,
  action,
}: {
  proposal: AccountActionProposal;
  userId: string;
  action: (formData: FormData) => Promise<void>;
}) {
  const pending = proposal.status === 'Pending';
  const mine = proposal.proposedBy !== null && proposal.proposedBy === userId;

  return (
    <Card>
      <div className="border-b border-stone-100 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip
            tone={
              proposal.status === 'Pending'
                ? 'warn'
                : proposal.status === 'Confirmed'
                  ? 'good'
                  : 'neutral'
            }
          >
            {proposal.status}
          </Chip>
          <Chip tone={proposal.kind === 'Reactivate' ? 'info' : 'bad'}>
            {PROPOSAL_KINDS[proposal.kind] ?? proposal.kind}
            {proposal.role ? `: ${proposal.role}` : ''}
          </Chip>
          {proposal.awaitsProposer ? <Chip tone="warn">Raised by the platform</Chip> : null}
          {proposal.reasonCode ? <Chip tone="neutral">{reasonName(proposal.reasonCode)}</Chip> : null}
        </div>

        <p className="mt-2 text-base font-bold text-stone-900">
          <Link
            href={`/admin/members?term=${encodeURIComponent(proposal.targetUserId)}`}
            className="underline-offset-2 hover:underline"
          >
            {proposal.targetFullName ?? 'An account that cannot be read'}
          </Link>
          {proposal.targetRole ? (
            <span className="ml-2 text-xs font-semibold text-stone-500">{proposal.targetRole}</span>
          ) : null}
        </p>
        <p className="mt-0.5 text-xs text-stone-500">
          <code className="text-[11px]">{proposal.targetUserId}</code> ·{' '}
          {proposal.proposedBy === null
            ? 'raised by the platform'
            : mine
              ? 'proposed by you'
              : `proposed by ${proposal.proposedByName ?? 'a member of staff'}`}{' '}
          <When iso={proposal.createdAt} />
          {proposal.kind === 'Suspend' ? (
            proposal.until ? (
              <>
                {' · until '}
                <When iso={proposal.until} byDate />
              </>
            ) : (
              ' · until reviewed'
            )
          ) : null}
        </p>

        {proposal.raisedByCaseId ? (
          <p className="mt-2 text-sm text-stone-700">
            Raised by the third strike on{' '}
            <Link
              href={`/admin/cases/${proposal.raisedByCaseId}?from=${encodeURIComponent('/admin/account-actions')}`}
              className="font-bold text-amber-700 underline-offset-2 hover:underline"
            >
              this moderation case
            </Link>
            .
          </p>
        ) : null}

        <div className="mt-3">
          <h3 className="text-[11px] font-black uppercase tracking-wider text-stone-500">
            {proposal.awaitsProposer ? 'The platform’s note' : 'The proposer’s note — what the member reads'}
          </h3>
          {proposal.reasonLabel ? (
            <p className="mt-1 text-xs text-stone-500">Reason as the member reads it: “{proposal.reasonLabel}”</p>
          ) : null}
          <p className="mt-1 border-l-2 border-stone-200 pl-3 text-sm leading-relaxed text-stone-800">
            {proposal.note}
          </p>
        </div>

        {proposal.decidedAt ? (
          <p className="mt-3 text-sm text-stone-700">
            {proposal.status} by {proposal.decidedBy === userId ? 'you' : (proposal.decidedByName ?? 'a member of staff')}{' '}
            <When iso={proposal.decidedAt} />
            {proposal.decisionNote ? `: ${proposal.decisionNote}` : '.'}
          </p>
        ) : null}
      </div>

      {pending ? (
        <form action={action} className="space-y-3 bg-stone-50 px-5 py-4">
          <input type="hidden" name="id" value={proposal.id} />

          {mine ? (
            <p className="text-sm text-stone-700">
              You proposed this, so a different member of staff must confirm or decline it. You can
              withdraw it.
            </p>
          ) : proposal.awaitsProposer ? (
            <p className="text-sm text-stone-700">
              Nobody has taken this up. Adopt it to make it your proposal — your note replaces the
              platform&apos;s and is what the member reads — and a different member of staff then
              confirms it. Or decline it.
            </p>
          ) : (
            <p className="text-sm text-stone-700">
              Confirming carries the action out. Declining leaves the account alone and tells the
              proposer why.
            </p>
          )}

          <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
            Note
            <textarea
              name="note"
              rows={2}
              maxLength={1000}
              className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
              placeholder={
                mine
                  ? 'Optional: why you are withdrawing it.'
                  : proposal.awaitsProposer
                    ? `Required to adopt (at least ${MINIMUM_NOTE_LENGTH} characters) or decline.`
                    : 'Required to decline; optional to confirm.'
              }
            />
            <RequiredWhen
              field="note"
              button="intent"
              when={['decline', 'adopt']}
              hint={
                mine
                  ? 'Optional to withdraw.'
                  : 'Declining needs a note, and adopting one of at least ten characters.'
              }
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {mine ? (
              <button
                type="submit"
                name="intent"
                value="withdraw"
                className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
              >
                Withdraw it
              </button>
            ) : (
              <>
                {proposal.awaitsProposer ? (
                  <button
                    type="submit"
                    name="intent"
                    value="adopt"
                    className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                  >
                    Adopt it
                  </button>
                ) : (
                  <button
                    type="submit"
                    name="intent"
                    value="confirm"
                    className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                  >
                    Confirm — carry it out
                  </button>
                )}
                <button
                  type="submit"
                  name="intent"
                  value="decline"
                  className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                >
                  Decline
                </button>
              </>
            )}
          </div>
        </form>
      ) : null}
    </Card>
  );
}
