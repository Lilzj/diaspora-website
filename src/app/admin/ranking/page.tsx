import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { policies, setPolicyEnabled, setStrategyEnabled, strategies } from '@/lib/admin/ranking';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Ranking' };

/**
 * What the platform decides to show people, and the rules that stop it.
 *
 * <p>
 * The first thing this page shows is not a weight. It is whether anything
 * implements the key at all — because a configured row naming a key no code
 * implements contributes silent zeroes to every score on its surface, or
 * enforces nothing, and the symptom is a feed that feels slightly wrong and
 * points at nothing.
 * </p>
 *
 * <p>
 * Changes take effect immediately and are audited. Enabling and disabling are
 * offered here; the weights are not, because retuning a ranking from a list of
 * number boxes is how a feed gets quietly broken between two page loads.
 * </p>
 */
export default async function RankingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { session, permitted } = await requirePermission('strategiesRead', '/admin/ranking');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Ranking" />
        <Failure status={403} message="Your account does not hold recommendations.strategies:read." />
      </>
    );
  }

  const canTune = holds(session.permissions, 'strategiesManage');
  const canSetPolicies = holds(session.permissions, 'policiesManage');

  const [ranking, rules] = await Promise.all([strategies(), policies()]);

  const unimplemented = [
    ...(ranking.ok ? ranking.data.filter((entry) => !entry.isImplemented && entry.isEnabled) : []),
    ...(rules.ok ? rules.data.filter((entry) => !entry.isImplemented && entry.isEnabled) : []),
  ].length;

  async function toggle(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/ranking?error=${encodeURIComponent(message)}`);

    const id = String(formData.get('id') ?? '');
    const kind = String(formData.get('kind') ?? '');
    const enable = String(formData.get('enable') ?? '') === 'yes';

    const outcome =
      kind === 'strategy'
        ? await setStrategyEnabled(id, enable)
        : kind === 'policy'
          ? await setPolicyEnabled(id, enable)
          : null;

    if (outcome === null) back('Choose what to change.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/ranking');
    redirect(`/admin/ranking?done=${enable ? 'enabled' : 'disabled'}`);
  }

  return (
    <>
      <PageHeader
        title="Ranking"
        lead="What the platform decides to show people, and the rules that stop it. Every change here takes effect immediately."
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
          {done === 'enabled' ? 'Enabled.' : 'Disabled.'} It applies to the next feed anybody loads.
        </p>
      ) : null}

      {unimplemented > 0 ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {unimplemented} enabled row{unimplemented === 1 ? '' : 's'} name a key nothing
            implements.
          </b>{' '}
          A strategy like that adds a silent zero to every score on its surface; a policy like that
          enforces nothing. Neither reports an error anywhere.
        </p>
      ) : null}

      <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
        Ranking strategies
      </h2>

      {!ranking.ok ? (
        <Failure message={ranking.message} status={ranking.status} />
      ) : ranking.data.length === 0 ? (
        <Empty title="No strategies" detail="Nothing is configured to rank anything." />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>Strategy</Th>
                <Th>Surface</Th>
                <Th>Weight</Th>
                <Th>State</Th>
                {canTune ? <Th>Change</Th> : null}
              </tr>
            </thead>
            <tbody>
              {ranking.data.map((entry) => (
                <tr key={entry.strategyId}>
                  <Td>
                    <span className="font-mono text-xs font-bold text-stone-900">{entry.key}</span>
                    <p className="mt-0.5 text-xs text-stone-600">{entry.description}</p>
                    {!entry.isImplemented ? (
                      <p className="mt-1 text-xs font-bold text-amber-800">
                        Nothing implements this key.
                      </p>
                    ) : null}
                    {!entry.runsOnColdStart ? (
                      <p className="mt-0.5 text-xs text-stone-500">
                        Skipped for somebody the platform knows nothing about.
                      </p>
                    ) : null}
                  </Td>
                  <Td>
                    <Chip tone="neutral">{entry.surface}</Chip>
                  </Td>
                  <Td className="tabular-nums">{entry.weight}</Td>
                  <Td>
                    <Chip
                      tone={!entry.isEnabled ? 'neutral' : entry.isImplemented ? 'good' : 'warn'}
                    >
                      {entry.isEnabled ? 'on' : 'off'}
                    </Chip>
                  </Td>
                  {canTune ? (
                    <Td>
                      <form action={toggle}>
                        <input type="hidden" name="id" value={entry.strategyId} />
                        <input type="hidden" name="kind" value="strategy" />
                        <button
                          type="submit"
                          name="enable"
                          value={entry.isEnabled ? 'no' : 'yes'}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                        >
                          Turn {entry.isEnabled ? 'off' : 'on'}
                        </button>
                      </form>
                    </Td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}

      <h2 className="mb-2.5 mt-7 text-sm font-black uppercase tracking-wider text-stone-500">
        Policies
      </h2>

      {!rules.ok ? (
        <Failure message={rules.message} status={rules.status} />
      ) : rules.data.length === 0 ? (
        <Empty title="No policies" detail="Nothing is held back from anybody's feed." />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>Policy</Th>
                <Th>Effect</Th>
                <Th>Applies to</Th>
                <Th>State</Th>
                {canSetPolicies ? <Th>Change</Th> : null}
              </tr>
            </thead>
            <tbody>
              {rules.data.map((rule) => (
                <tr key={rule.policyId}>
                  <Td>
                    <span className="font-mono text-xs font-bold text-stone-900">{rule.key}</span>
                    <p className="mt-0.5 text-xs text-stone-600">{rule.description}</p>
                    {!rule.isImplemented ? (
                      <p className="mt-1 text-xs font-bold text-amber-800">
                        Nothing implements this key, so it enforces nothing.
                      </p>
                    ) : null}
                  </Td>
                  <Td>
                    <Chip tone={rule.effect === 'Exclude' ? 'bad' : 'warn'}>
                      {rule.effect}
                      {rule.effect === 'Demote' ? ` ×${rule.demotionFactor}` : ''}
                    </Chip>
                  </Td>
                  <Td className="text-xs">
                    {rule.surfaces.length === 0 ? 'Every surface' : rule.surfaces.join(', ')}
                    {' · '}
                    {rule.targetTypes.length === 0 ? 'everything' : rule.targetTypes.join(', ')}
                  </Td>
                  <Td>
                    <Chip tone={!rule.isEnabled ? 'neutral' : rule.isImplemented ? 'good' : 'warn'}>
                      {rule.isEnabled ? 'on' : 'off'}
                    </Chip>
                    {rule.isSystem ? (
                      <p className="mt-0.5 text-xs text-stone-500">System. Cannot be turned off.</p>
                    ) : null}
                  </Td>
                  {canSetPolicies ? (
                    <Td>
                      {rule.isSystem ? (
                        <span className="text-xs text-stone-400">—</span>
                      ) : (
                        <form action={toggle}>
                          <input type="hidden" name="id" value={rule.policyId} />
                          <input type="hidden" name="kind" value="policy" />
                          <button
                            type="submit"
                            name="enable"
                            value={rule.isEnabled ? 'no' : 'yes'}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
                          >
                            Turn {rule.isEnabled ? 'off' : 'on'}
                          </button>
                        </form>
                      )}
                    </Td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}
    </>
  );
}
