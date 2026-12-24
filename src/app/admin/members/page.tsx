import Link from 'next/link';
import { redirect } from 'next/navigation';

import { RequiredWhen } from '@/components/admin/RequiredWhen';
import { Card, Chip, Failure, PageHeader, When } from '@/components/admin/Shell';
import { PROPOSAL_KINDS, accountActions, type AccountActionProposal } from '@/lib/admin/account-actions';
import { requireStaff } from '@/lib/admin/guard';
import {
  ROLES,
  ROLES_NEEDING_SECOND_STAFF,
  assignRole,
  disableMember,
  findMember,
  memberHistory,
  reactivateMember,
  reinstateMember,
  revokeMemberSessions,
  republishPhoneVerification,
  suspendMember,
  type AdminMember,
  type SecurityEvent,
} from '@/lib/admin/members';
import { MINIMUM_NOTE_LENGTH, MODERATION_REASONS, isReasonCode } from '@/lib/admin/moderation-reasons';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Members' };

/**
 * Find a member, see where they stand, and act.
 *
 * <p>
 * A lookup rather than a search, which is the platform's shape and the right one:
 * staff arrive holding a handle somebody gave them. Listing the whole membership
 * is a different capability with different consequences, and it should be asked
 * for deliberately rather than turn up as a side effect of this page.
 * </p>
 *
 * <p>
 * <b>Suspending, closing, reopening and granting Admin or SuperAdmin are
 * proposals since 7 Nov 2026.</b> The platform answers with a proposal, and the
 * account changes only when a second member of staff confirms it on
 * <code>/admin/account-actions</code>. This page says "proposed" and never that
 * the action happened.
 * </p>
 */
export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ term?: string; error?: string; done?: string }>;
}) {
  const { term, error, done } = await searchParams;
  const session = await requireStaff('/admin/members');

  const can = {
    read: holds(session.permissions, 'readAnyUser'),
    suspend: holds(session.permissions, 'suspendUser'),
    reinstate: holds(session.permissions, 'reinstateUser'),
    disable: holds(session.permissions, 'disableUser'),
    revoke: holds(session.permissions, 'revokeAnySession'),
    roles: holds(session.permissions, 'assignRoles'),
    history: holds(session.permissions, 'readAnySecurityEvents'),
    republish: holds(session.permissions, 'republishMemberFacts'),
  };

  const found = term && can.read ? await findMember(term) : null;
  const member = found?.ok ? found.data : null;

  const history = member && can.history ? await memberHistory(member.id, 25) : null;
  const pending = member && can.read ? await accountActions({ userId: member.id, status: 'Pending' }) : null;

  async function act(formData: FormData): Promise<void> {
    'use server';

    const userId = String(formData.get('userId') ?? '');
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();
    const reasonCode = String(formData.get('reasonCode') ?? '');
    const until = String(formData.get('suspendedUntil') ?? '').trim();
    const role = String(formData.get('role') ?? '');
    const lookup = String(formData.get('term') ?? '');

    const query = (extra: string) =>
      `/admin/members?term=${encodeURIComponent(lookup)}&${extra}`;
    const back = (message: string): never => redirect(query(`error=${encodeURIComponent(message)}`));

    const proposes = action === 'suspend' || action === 'disable' || action === 'reactivate';

    // Every action on an account needs a reason since 7 Nov 2026, and the
    // three that are proposals need a reason code and at least ten characters (StaffReasonRules).
    if (action !== 'republish-phone' && !reason) {
      back('A reason is required. It is recorded with the action.');
    }

    if (proposes && !isReasonCode(reasonCode)) {
      back('Choose the reason code. The member is told its wording.');
    }

    if (proposes && reason.length < MINIMUM_NOTE_LENGTH) {
      back(`The reason needs at least ${MINIMUM_NOTE_LENGTH} characters. The member reads it.`);
    }

    const outcome =
      action === 'suspend'
        ? await suspendMember(userId, reasonCode, reason, until ? new Date(until).toISOString() : undefined)
        : action === 'reinstate'
          ? await reinstateMember(userId, reason)
          : action === 'disable'
            ? await disableMember(userId, reasonCode, reason)
            : action === 'reactivate'
              ? await reactivateMember(userId, reasonCode, reason)
              : action === 'revoke'
                ? await revokeMemberSessions(userId, reason)
                : action === 'role'
                  ? await assignRole(userId, role, reason)
                  : action === 'republish-phone'
                    ? await republishPhoneVerification(userId)
                    : null;

    if (!outcome) back('Choose what to do.');
    if (outcome && !outcome.ok) {
      back(outcome.message);
      return;
    }

    // 202 is a proposal: nothing has happened to the account yet. Read from the platform's answer,
    // not from which action was asked for, so a change in what needs a second member of staff
    // cannot make this page claim something happened that did not.
    const proposed = outcome?.ok && outcome.status === 202;

    redirect(query(`done=${encodeURIComponent(proposed ? `proposed-${action}` : action)}`));
  }

  return (
    <>
      <PageHeader
        title="Members"
        lead="Look somebody up by identifier, email address or phone number. Everything done here is recorded against your account and against theirs."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done && done.startsWith('proposed-') ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          Proposed — a second member of staff must confirm. Nothing has changed on the account yet.{' '}
          <Link href="/admin/account-actions" className="font-bold underline underline-offset-2">
            Proposals waiting
          </Link>
        </p>
      ) : done && DONE[done] ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          {DONE[done]}
        </p>
      ) : null}

      <form className="mb-6 flex flex-wrap items-end gap-3" action="/admin/members">
        <label className="min-w-[22rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
          Identifier, email address or phone number
          <input
            name="term"
            defaultValue={term ?? ''}
            required
            className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium normal-case tracking-normal text-stone-800"
            placeholder="amara@example.com, +230…, or an account id"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
        >
          Find
        </button>
      </form>

      {!can.read ? (
        <Failure
          status={403}
          message="Your account does not hold identity:users:read, so you cannot look members up."
        />
      ) : null}

      {found && !found.ok ? (
        <Failure
          message={
            found.status === 404
              ? 'No account answers to that. Check the address or number you were given.'
              : found.message
          }
          status={found.status}
        />
      ) : null}

      {member ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-6">
            <MemberCard member={member} />
            {pending ? <PendingCard result={pending} /> : null}
            {can.history ? <HistoryCard events={history?.ok ? history.data : []} /> : null}
          </div>

          <Card>
            <div className="border-b border-stone-100 px-5 py-3">
              <h2 className="text-sm font-bold text-stone-900">Act on this account</h2>
            </div>

            <form action={act} className="space-y-5 px-5 py-5">
              <input type="hidden" name="userId" value={member.id} />
              <input type="hidden" name="term" value={term ?? ''} />

              <fieldset>
                <legend className="text-xs font-black uppercase tracking-wider text-stone-500">
                  What to do
                </legend>
                <div className="mt-2 space-y-2">
                  {[
                    [
                      'suspend',
                      'Propose a suspension',
                      'A second member of staff must confirm it. Once suspended they reach only the suspension screen, where they can appeal.',
                      can.suspend,
                    ],
                    ['reinstate', 'Reinstate', 'Lift a suspension or a hard lock. Takes effect at once.', can.reinstate],
                    [
                      'revoke',
                      'Sign out everywhere',
                      'Ends every session. They keep the account and can sign back in.',
                      can.revoke,
                    ],
                    [
                      'role',
                      'Change their role',
                      'Signs them out so it takes effect. Granting Admin or Super admin is a proposal a second member of staff must confirm.',
                      can.roles,
                    ],
                    [
                      'republish-phone',
                      'Re-announce their verified phone',
                      'For accounts verified before Trust was told. Changes nothing here.',
                      can.republish,
                    ],
                    member.accountStatus === 'Disabled'
                      ? [
                          'reactivate',
                          'Propose reopening the account',
                          'How a closed member’s appeal is honoured. A second member of staff must confirm it; they return at limited access.',
                          can.disable,
                        ]
                      : [
                          'disable',
                          'Propose closing the account',
                          'The heaviest action here. A second member of staff must confirm it.',
                          can.disable,
                        ],
                  ].map(([value, label, blurb, allowed]) =>
                    allowed ? (
                      <label
                        key={String(value)}
                        className="flex cursor-pointer gap-3 rounded-xl border border-stone-200 px-3.5 py-2.5 transition hover:border-stone-300 hover:bg-stone-50 has-checked:border-amber-400 has-checked:bg-amber-50"
                      >
                        <input
                          type="radio"
                          name="action"
                          value={String(value)}
                          required
                          className="mt-0.5 h-4 w-4"
                        />
                        <span>
                          <span className="block text-sm font-bold text-stone-900">{label}</span>
                          <span className="block text-xs text-stone-600">{blurb}</span>
                        </span>
                      </label>
                    ) : null
                  )}
                </div>
              </fieldset>

              {can.roles ? (
                <div>
                  <label
                    htmlFor="role"
                    className="block text-xs font-black uppercase tracking-wider text-stone-500"
                  >
                    Role — used only by &ldquo;change their role&rdquo;
                  </label>
                  <select
                    id="role"
                    name="role"
                    defaultValue={member.role}
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                  >
                    {ROLES.map((entry) => (
                      <option key={entry.value} value={entry.value}>
                        {entry.label}
                        {entry.staff ? ' · staff' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-stone-500">
                    Nobody can change their own role or one at or above their rank, and only a
                    super admin can grant that one. Granting{' '}
                    {ROLES_NEEDING_SECOND_STAFF.join(' or ')} waits for a second member of staff.
                  </p>
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="reasonCode"
                  className="block text-xs font-black uppercase tracking-wider text-stone-500"
                >
                  Reason code — to suspend, close or reopen
                </label>
                <select
                  id="reasonCode"
                  name="reasonCode"
                  defaultValue=""
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                >
                  <option value="">Choose…</option>
                  {MODERATION_REASONS.map((reason) => (
                    <option key={reason.code} value={reason.code}>
                      {reason.name} — the member reads “{reason.label}”
                    </option>
                  ))}
                </select>
                <RequiredWhen
                  field="reasonCode"
                  watch="action"
                  when={['suspend', 'disable', 'reactivate']}
                  hint="Suspending, closing and reopening need a reason code."
                />
              </div>

              <div>
                <label
                  htmlFor="reason"
                  className="block text-xs font-black uppercase tracking-wider text-stone-500"
                >
                  Reason — required; at least {MINIMUM_NOTE_LENGTH} characters to suspend, close or
                  reopen
                </label>
                <textarea
                  id="reason"
                  name="reason"
                  rows={2}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                  placeholder="What happened, in words the member can act on. It is recorded with the action."
                />
                <RequiredWhen
                  field="reason"
                  watch="action"
                  unless={['republish-phone']}
                  hint="Every action on an account needs a reason."
                />
              </div>

              <div>
                <label
                  htmlFor="suspendedUntil"
                  className="block text-xs font-black uppercase tracking-wider text-stone-500"
                >
                  Suspended until — optional
                </label>
                <input
                  id="suspendedUntil"
                  name="suspendedUntil"
                  type="date"
                  className="mt-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                />
                <p className="mt-1 text-xs text-stone-500">
                  Left empty, a suspension is indefinite and pending review — heavier than a
                  dated one.
                </p>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-stone-800"
              >
                Record it
              </button>
            </form>
          </Card>
        </div>
      ) : null}
    </>
  );
}

/** What happened, for the actions that happen at once. Proposals have their own notice. */
const DONE: Record<string, string> = {
  role: 'Role changed — their sessions were signed out so the new one takes effect.',
  revoke: 'Signed out of every device.',
  reinstate: 'Reinstated.',
  'republish-phone': 'Their verified phone was announced again. Nothing changed on the account.',
};

/**
 * Proposals about this account still waiting for a second member of staff, so
 * nobody proposes the same thing twice — the platform refuses a second one anyway.
 */
function PendingCard({
  result,
}: {
  result: { ok: true; data: AccountActionProposal[] } | { ok: false; message: string; status: number };
}) {
  if (result.ok && result.data.length === 0) return null;

  return (
    <Card>
      <div className="flex items-center justify-between border-b border-stone-100 px-5 py-3">
        <h2 className="text-sm font-bold text-stone-900">Waiting for a second member of staff</h2>
        <Link
          href="/admin/account-actions"
          className="text-xs font-bold text-amber-700 underline-offset-2 hover:underline"
        >
          All proposals
        </Link>
      </div>
      {!result.ok ? (
        <p className="px-5 py-4 text-sm text-coral-700">{result.message}</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {result.data.map((proposal) => (
            <li key={proposal.id} className="px-5 py-3 text-sm">
              <span className="font-semibold text-stone-900">
                {PROPOSAL_KINDS[proposal.kind] ?? proposal.kind}
                {proposal.role ? `: ${proposal.role}` : ''}
              </span>
              <span className="block text-xs text-stone-500">
                {proposal.awaitsProposer
                  ? 'Raised by the platform; nobody has taken it up yet'
                  : `Proposed by ${proposal.proposedByName ?? 'a member of staff'}`}{' '}
                · <When iso={proposal.createdAt} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function MemberCard({ member }: { member: AdminMember }) {
  const suspended = member.accountStatus !== 'Active';

  return (
    <Card>
      <div className="border-b border-stone-100 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Chip tone={suspended ? 'bad' : 'good'}>{member.accountStatus}</Chip>
          <Chip tone={member.isStaff ? 'warn' : 'neutral'}>{member.role}</Chip>
          <Chip tone="info">{member.accessState}</Chip>
          {member.isPhoneVerified ? <Chip tone="good">Phone verified</Chip> : null}
        </div>
        <p className="mt-2.5 text-base font-bold text-stone-900">{member.fullName}</p>
        <p className="text-xs text-stone-500">
          <code className="text-[11px]">{member.id}</code>
        </p>
      </div>

      <dl className="divide-y divide-stone-100">
        {[
          ['Email', member.email ?? '—'],
          ['Phone', member.phoneNumber],
          ['Nationality', member.nationality],
          ['Lives in', member.countryOfResidence],
          ['Joined', <When key="j" iso={member.createdAt} />],
          ['Last signed in', <When key="l" iso={member.lastLoginAt} />],
          ...(member.statusReason ? [['Status reason', member.statusReason]] : []),
          ...(member.suspendedUntil
            ? [['Suspended until', <When key="s" iso={member.suspendedUntil} byDate />]]
            : []),
        ].map(([label, value]) => (
          <div key={String(label)} className="flex gap-4 px-5 py-2.5 text-sm">
            <dt className="w-36 shrink-0 font-semibold text-stone-500">{label}</dt>
            <dd className="text-stone-800">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function HistoryCard({ events }: { events: SecurityEvent[] }) {
  return (
    <Card>
      <div className="border-b border-stone-100 px-5 py-3">
        <h2 className="text-sm font-bold text-stone-900">Security history</h2>
      </div>
      {events.length === 0 ? (
        <p className="px-5 py-6 text-sm text-stone-500">Nothing recorded.</p>
      ) : (
        <ul className="divide-y divide-stone-100">
          {events.map((event, index) => (
            <li key={event.id ?? index} className="flex gap-3 px-5 py-2.5 text-sm">
              <span className="w-28 shrink-0 text-xs text-stone-500">
                <When iso={event.occurredAt} />
              </span>
              <span className="min-w-0">
                <span className="font-semibold text-stone-900">{event.type}</span>
                {event.description ? (
                  <span className="block text-xs text-stone-600">{event.description}</span>
                ) : null}
              </span>
              {event.severity && event.severity !== 'Informational' ? (
                <span className="ml-auto">
                  <Chip tone={event.severity === 'Critical' ? 'bad' : 'warn'}>
                    {event.severity}
                  </Chip>
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
