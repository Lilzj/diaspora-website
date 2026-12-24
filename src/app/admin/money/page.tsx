import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { financialCapabilities, financialPolicies } from '@/lib/admin/money';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Money rules' };

/**
 * What this deployment can do with money, and the rules it does it under.
 *
 * <p>
 * Read-only, and that is the design rather than an omission. A financial policy
 * is never edited: publishing writes a new version and closes the old one, so
 * every historical charge still points at the rule it was actually charged
 * under. A screen offering an edit would be offering to rewrite what happened,
 * and publishing a new version is a decision that belongs somewhere slower than
 * a button on a list.
 * </p>
 *
 * <p>
 * The capabilities at the top are worth reading before believing any other money
 * screen. A settlement provider being registered says the deployment does payouts
 * somewhere; it says nothing about whether one can be routed.
 * </p>
 */
export default async function MoneyPage() {
  const { permitted } = await requirePermission('policiesReadFinancial', '/admin/money');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Money rules" />
        <Failure status={403} message="Your account does not hold financial:policies:read." />
      </>
    );
  }

  const [capabilities, policies] = await Promise.all([
    financialCapabilities(),
    financialPolicies(),
  ]);

  return (
    <>
      <PageHeader
        title="Money rules"
        lead="What this deployment can do, and the versioned rules it does it under. Nothing here is edited — a new version is published instead."
      />

      {!capabilities.ok ? (
        <Failure message={capabilities.message} status={capabilities.status} />
      ) : (
        <Card>
          <div className="grid gap-px bg-stone-100 sm:grid-cols-2">
            <div className="bg-white px-5 py-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                Can this deployment pay somebody
              </p>
              <p className="mt-1.5">
                <Chip tone={capabilities.data.payoutsEnabled ? 'good' : 'warn'}>
                  {capabilities.data.payoutsEnabled ? 'Payouts can be routed' : 'No payouts'}
                </Chip>
              </p>
              <p className="mt-2 text-sm text-stone-600">
                {capabilities.data.payoutsEnabled
                  ? 'A withdrawal can actually be routed, not merely offered.'
                  : 'A provider may be registered, but nothing can be routed. Do not offer a withdrawal screen.'}
              </p>
            </div>

            <div className="bg-white px-5 py-4">
              <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                Gateways and methods
              </p>
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                {capabilities.data.gateways.length === 0 ? (
                  <span className="text-sm text-stone-500">None registered.</span>
                ) : (
                  capabilities.data.gateways.map((gateway) => (
                    <Chip key={gateway} tone="neutral">
                      {gateway}
                    </Chip>
                  ))
                )}
              </p>
              <p className="mt-2 text-sm text-stone-600">
                {capabilities.data.supportedMethods.join(', ') || 'No methods.'}
              </p>
            </div>
          </div>

          <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
            {capabilities.data.currencies.length} currenc
            {capabilities.data.currencies.length === 1 ? 'y' : 'ies'} formatted.{' '}
            {capabilities.data.currencyConversionEnabled
              ? 'Conversion is on.'
              : 'The platform never converts — every figure is in the currency it was denominated in.'}
          </p>
        </Card>
      )}

      <h2 className="mb-2.5 mt-7 text-sm font-black uppercase tracking-wider text-stone-500">
        Policy versions
      </h2>

      {!policies.ok ? (
        <Failure message={policies.message} status={policies.status} />
      ) : policies.data.length === 0 ? (
        <Empty
          title="No policies"
          detail="Nothing is charged under a recorded rule on this deployment."
        />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>Policy</Th>
                <Th>Scope</Th>
                <Th>In force</Th>
                <Th>Terms</Th>
              </tr>
            </thead>
            <tbody>
              {policies.data.map((policy) => (
                <tr key={policy.policyId}>
                  <Td>
                    <span className="font-mono text-xs font-bold text-stone-900">
                      {policy.versionLabel}
                    </span>
                    <p className="mt-0.5 text-xs text-stone-600">{policy.description}</p>
                    {policy.isSystem ? (
                      <p className="mt-0.5 text-xs text-stone-500">
                        Guaranteed by the platform. A deployment may not retire it.
                      </p>
                    ) : null}
                  </Td>
                  <Td>
                    <Chip tone="neutral">
                      {policy.scope}
                      {policy.scopeValue ? ` · ${policy.scopeValue}` : ''}
                    </Chip>
                  </Td>
                  <Td>
                    <Chip tone={policy.isActive ? 'good' : 'neutral'}>
                      {policy.isActive ? 'current' : 'superseded'}
                    </Chip>
                    <p className="mt-0.5 text-xs text-stone-500">
                      from <When iso={policy.effectiveFrom} byDate />
                      {policy.effectiveTo ? (
                        <>
                          {' to '}
                          <When iso={policy.effectiveTo} byDate />
                        </>
                      ) : null}
                    </p>
                  </Td>
                  <Td className="text-xs">
                    {Object.entries(policy.parameters).length === 0 ? (
                      <span className="text-stone-400">none</span>
                    ) : (
                      <ul className="space-y-0.5">
                        {Object.entries(policy.parameters).map(([key, value]) => (
                          <li key={key} className="tabular-nums">
                            <span className="font-mono text-[11px] text-stone-500">{key}</span>{' '}
                            {value}
                          </li>
                        ))}
                      </ul>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}
    </>
  );
}
