import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { duration, featureFlags, health, killSwitch, outbox, workers } from '@/lib/admin/operations';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Operations' };

function healthTone(state: string): 'good' | 'warn' | 'bad' | 'neutral' {
  if (state === 'Healthy') return 'good';
  if (state === 'Degraded') return 'warn';
  if (state === 'Unhealthy') return 'bad';

  return 'neutral';
}

/**
 * What the platform is doing, right now, on the instance that answered.
 *
 * <p>
 * Read-only on purpose. Turning a flag off, engaging the kill switch and
 * replaying a dead letter all exist and all take a second permission; none of
 * them belongs behind a button somebody finds while looking for a number.
 * </p>
 *
 * <p>
 * Health is per-instance, not per-platform: this is one machine's answer, and on
 * a deployment running several it is the one that happened to take the request.
 * </p>
 */
export default async function OperationsPage() {
  const { session, permitted } = await requirePermission('operationsRead', '/admin/operations');

  const canReadOutbox = holds(session.permissions, 'outboxRead');

  if (!permitted && !canReadOutbox) {
    return (
      <>
        <PageHeader title="Operations" />
        <Failure
          status={403}
          message="Your account holds neither platform:operations:read nor platform:outbox:read."
        />
      </>
    );
  }

  const [healthResult, workersResult, flagsResult, killResult, outboxResult] = await Promise.all([
    permitted ? health() : null,
    permitted ? workers() : null,
    permitted ? featureFlags() : null,
    permitted ? killSwitch() : null,
    canReadOutbox ? outbox() : null,
  ]);

  return (
    <>
      <PageHeader
        title="Operations"
        lead="One instance's answer about itself. Nothing on this page changes anything."
      />

      {killResult?.ok && killResult.data.isEngaged ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-bold text-coral-700"
        >
          The kill switch is engaged
          {killResult.data.reason ? `: ${killResult.data.reason}` : '.'}
          {killResult.data.engagedBy ? ` Engaged by ${killResult.data.engagedBy}.` : ''}
        </p>
      ) : null}

      {healthResult ? (
        <section className="mb-6">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Health
          </h2>
          {!healthResult.ok ? (
            <Failure message={healthResult.message} status={healthResult.status} />
          ) : (
            <Card>
              <div className="flex flex-wrap items-center gap-3 border-b border-stone-100 px-5 py-4">
                <Chip tone={healthTone(healthResult.data.state)}>{healthResult.data.state}</Chip>
                <span className="text-sm text-stone-700">
                  {healthResult.data.instance} · checked <When iso={healthResult.data.checkedAt} />
                </span>
              </div>

              <div className="divide-y divide-stone-100">
                {healthResult.data.results
                  .filter((entry) => entry.state !== 'Healthy')
                  .map((entry) => (
                    <div key={`${entry.module}-${entry.name}`} className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip tone={healthTone(entry.state)}>{entry.state}</Chip>
                        <span className="text-sm font-bold text-stone-900">{entry.name}</span>
                        <span className="text-xs text-stone-500">{entry.module}</span>
                      </div>
                      <p className="mt-1 text-sm text-stone-700">{entry.description}</p>
                      {entry.error ? (
                        <p className="mt-1 font-mono text-xs text-coral-700">{entry.error}</p>
                      ) : null}
                    </div>
                  ))}

                {healthResult.data.results.every((entry) => entry.state === 'Healthy') ? (
                  <p className="px-5 py-4 text-sm text-stone-600">
                    All {healthResult.data.results.length} checks are healthy.
                  </p>
                ) : null}
              </div>
            </Card>
          )}
        </section>
      ) : null}

      {outboxResult ? (
        <section className="mb-6">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Outbox
          </h2>
          {!outboxResult.ok ? (
            <Failure message={outboxResult.message} status={outboxResult.status} />
          ) : (
            <Card>
              <div className="grid grid-cols-2 gap-px bg-stone-100 sm:grid-cols-5">
                {[
                  { label: 'Pending', value: outboxResult.data.pending },
                  { label: 'Claimed', value: outboxResult.data.claimed },
                  { label: 'Retrying', value: outboxResult.data.retrying },
                  { label: 'Delivered', value: outboxResult.data.delivered },
                  { label: 'Dead-lettered', value: outboxResult.data.deadLettered },
                ].map((cell) => (
                  <div key={cell.label} className="bg-white px-5 py-4">
                    <p className="text-2xl font-black tabular-nums text-stone-900">{cell.value}</p>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      {cell.label}
                    </p>
                  </div>
                ))}
              </div>

              <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
                Oldest message waiting: {duration(outboxResult.data.oldestPendingSeconds)}.{' '}
                {outboxResult.data.retrying > 0
                  ? 'A retry backlog is something being refused, which a depth of new messages is not.'
                  : null}
              </p>
            </Card>
          )}
        </section>
      ) : null}

      {workersResult ? (
        <section className="mb-6">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Background workers
          </h2>
          {!workersResult.ok ? (
            <Failure message={workersResult.message} status={workersResult.status} />
          ) : workersResult.data.length === 0 ? (
            <Empty title="No workers" detail="This instance runs no background loops." />
          ) : (
            <Card>
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Worker</Th>
                    <Th>State</Th>
                    <Th>Last success</Th>
                    <Th>Runs</Th>
                    <Th>Failures</Th>
                  </tr>
                </thead>
                <tbody>
                  {workersResult.data.map((worker) => (
                    <tr key={`${worker.module}-${worker.name}`}>
                      <Td>
                        <span className="font-bold text-stone-900">{worker.name}</span>
                        <span className="ml-2 text-xs text-stone-500">{worker.module}</span>
                        {worker.lastError ? (
                          <p className="mt-0.5 font-mono text-xs text-coral-700">
                            {worker.lastError}
                          </p>
                        ) : null}
                      </Td>
                      <Td>
                        <Chip
                          tone={
                            worker.lifecycle === 'Running'
                              ? 'good'
                              : worker.lifecycle === 'Recovering'
                                ? 'warn'
                                : 'neutral'
                          }
                        >
                          {worker.lifecycle}
                        </Chip>
                      </Td>
                      <Td>
                        <When iso={worker.lastSuccessAt} />
                      </Td>
                      <Td>{worker.totalRuns}</Td>
                      <Td>{worker.consecutiveFailures}</Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </Card>
          )}
        </section>
      ) : null}

      {flagsResult ? (
        <section>
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Feature flags
          </h2>
          {!flagsResult.ok ? (
            <Failure message={flagsResult.message} status={flagsResult.status} />
          ) : flagsResult.data.length === 0 ? (
            <Empty title="No flags" detail="No module declares one." />
          ) : (
            <Card>
              <TableWrap>
                <thead>
                  <tr>
                    <Th>Flag</Th>
                    <Th>Default</Th>
                    <Th>Last changed</Th>
                  </tr>
                </thead>
                <tbody>
                  {flagsResult.data.map((flag) => (
                    <tr key={flag.name}>
                      <Td>
                        <span className="font-mono text-xs font-bold text-stone-900">
                          {flag.name}
                        </span>
                        <p className="mt-0.5 text-xs text-stone-600">{flag.description}</p>
                      </Td>
                      <Td>
                        <Chip tone={flag.defaultState ? 'good' : 'neutral'}>
                          {flag.defaultState ? 'on' : 'off'}
                        </Chip>
                      </Td>
                      <Td>
                        <When iso={flag.updatedAt} />
                        {flag.updatedBy ? (
                          <span className="ml-1 text-xs text-stone-500">by {flag.updatedBy}</span>
                        ) : null}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </Card>
          )}
        </section>
      ) : null}
    </>
  );
}
