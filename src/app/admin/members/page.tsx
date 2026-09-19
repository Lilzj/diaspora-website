import { redirect } from 'next/navigation';

import { Card, Failure, PageHeader } from '@/components/admin/Shell';
import { requireStaff } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { disableMember, looksLikeId, reinstateMember, suspendMember } from '@/lib/admin/members';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Members' };

/**
 * Acting on a member's account.
 *
 * <p>
 * The page takes an identifier rather than offering a search, because the
 * platform has no route that reads another member. `identity:users:read` exists
 * as a permission and nothing requires it, so there is nothing to search with —
 * saying that plainly is better than a search box that returns nothing.
 * </p>
 */
export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const session = await requireStaff('/admin/members');

  const canSuspend = holds(session.permissions, 'suspendUser');
  const canReinstate = holds(session.permissions, 'reinstateUser');
  const canDisable = holds(session.permissions, 'disableUser');

  if (!canSuspend && !canReinstate && !canDisable) {
    return (
      <>
        <PageHeader title="Members" />
        <Failure
          status={403}
          message="Your account holds none of suspend, reinstate or close, so there is nothing here for you to do."
        />
      </>
    );
  }

  async function act(formData: FormData): Promise<void> {
    'use server';

    const userId = String(formData.get('userId') ?? '').trim();
    const action = String(formData.get('action') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();
    const until = String(formData.get('suspendedUntil') ?? '').trim();

    const back = (message: string): never =>
      redirect(`/admin/members?error=${encodeURIComponent(message)}`);

    if (!looksLikeId(userId)) back("That does not look like a member's identifier.");

    // Suspending and closing both require a reason at the platform, and both are
    // recorded against the member. Asking here means the refusal is legible.
    if ((action === 'suspend' || action === 'disable') && !reason) {
      back('A reason is required — it is recorded and the member is told.');
    }

    const outcome =
      action === 'suspend'
        ? await suspendMember(userId, reason, until ? new Date(until).toISOString() : undefined)
        : action === 'reinstate'
          ? await reinstateMember(userId, reason || undefined)
          : action === 'disable'
            ? await disableMember(userId, reason)
            : null;

    if (!outcome) back('Choose what to do.');
    if (outcome && !outcome.ok) {
      back(outcome.message);
      return;
    }

    redirect(`/admin/members?done=${encodeURIComponent(action)}`);
  }

  return (
    <>
      <PageHeader
        title="Members"
        lead="Suspend an account, lift a suspension, or close one. Every action is recorded against your account and the member is told."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {done ? (
        <p className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700">
          Done — the account was {done === 'disable' ? 'closed' : `${done}d`}.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <div className="border-b border-stone-100 px-5 py-3">
            <h2 className="text-sm font-bold text-stone-900">Act on an account</h2>
          </div>

          <form action={act} className="space-y-5 px-5 py-5">
            <div>
              <label
                htmlFor="userId"
                className="block text-xs font-black uppercase tracking-wider text-stone-500"
              >
                Member identifier
              </label>
              <input
                id="userId"
                name="userId"
                required
                placeholder="00000000-0000-0000-0000-000000000000"
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-stone-800"
              />
              <p className="mt-1 text-xs text-stone-500">
                The platform has no route that reads or searches a member, so this has to be the
                identifier itself.
              </p>
            </div>

            <fieldset>
              <legend className="text-xs font-black uppercase tracking-wider text-stone-500">
                What to do
              </legend>
              <div className="mt-2 space-y-2">
                {[
                  ['suspend', 'Suspend', 'They cannot sign in until it lifts.', canSuspend],
                  ['reinstate', 'Reinstate', 'Lift a suspension or a hard lock.', canReinstate],
                  ['disable', 'Close the account', 'The heaviest action here.', canDisable],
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

            <div>
              <label
                htmlFor="reason"
                className="block text-xs font-black uppercase tracking-wider text-stone-500"
              >
                Reason — required to suspend or close
              </label>
              <textarea
                id="reason"
                name="reason"
                rows={2}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800"
                placeholder="What happened, in the words the member will read."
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
                Left empty, a suspension is indefinite and pending review — a heavier decision
                than a dated one.
              </p>
            </div>

            <button
              type="submit"
              className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-stone-800"
            >
              Do it
            </button>
          </form>
        </Card>

        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <p className="text-sm font-bold text-amber-900">What is missing, and why</p>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-800">
              Four staff permissions exist in the platform with no route that requires them:
              reading any member, reading their security history, signing them out, and assigning
              a role. Until those endpoints exist, this page cannot show you who you are acting
              on — and making somebody staff is still a database write.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white px-5 py-4">
            <p className="text-sm font-bold text-stone-900">What your account holds</p>
            <ul className="mt-2 space-y-1 text-xs text-stone-600">
              <li>Suspend: {canSuspend ? 'yes' : 'no'}</li>
              <li>Reinstate: {canReinstate ? 'yes' : 'no'}</li>
              <li>Close an account: {canDisable ? 'yes' : 'no'}</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
