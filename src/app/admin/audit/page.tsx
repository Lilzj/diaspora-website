import { Card, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { auditTrail } from '@/lib/admin/audit';
import { requirePermission } from '@/lib/admin/guard';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Audit trail' };

/**
 * Who did what, to what, and why — newest first.
 *
 * <p>
 * Read-only. Filter by the thing acted on (a listing, a job, a member's id), by
 * the person who acted, or by an action name or its start (<code>identity.</code>
 * is every identity action). Staff reading a member's account, sign-in history or
 * verification are on it too.
 * </p>
 */
export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ entityId?: string; actorUserId?: string; action?: string }>;
}) {
  const { permitted } = await requirePermission('auditRead', '/admin/audit');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Audit trail" />
        <Failure status={403} message="Your account does not hold platform:audit:read." />
      </>
    );
  }

  const { entityId, actorUserId, action } = await searchParams;
  const result = await auditTrail({ entityId, actorUserId, action });

  return (
    <>
      <PageHeader
        title="Audit trail"
        lead="What staff and members did, to what, and the reason given. Only actions that succeeded are recorded."
      />

      <form className="mb-5 flex flex-wrap items-end gap-3" method="get">
        {[
          { name: 'entityId', label: 'Acted on (id)', value: entityId },
          { name: 'actorUserId', label: 'Who acted (id)', value: actorUserId },
          { name: 'action', label: 'Action, or its start', value: action },
        ].map((field) => (
          <label
            key={field.name}
            className="min-w-[14rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500"
          >
            {field.label}
            <input
              name={field.name}
              defaultValue={field.value ?? ''}
              className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
            />
          </label>
        ))}
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
        >
          Show
        </button>
      </form>

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty title="Nothing recorded for this filter." />
      ) : (
        <Card>
          <TableWrap>
            <thead>
              <tr>
                <Th>When</Th>
                <Th>Action</Th>
                <Th>Acted on</Th>
                <Th>Who</Th>
                <Th>Reason</Th>
              </tr>
            </thead>
            <tbody>
              {result.data.map((record) => (
                <tr key={record.id} className="border-b border-stone-100 align-top">
                  <Td>
                    <When iso={record.occurredAt} />
                  </Td>
                  <Td>
                    <span className="font-semibold text-stone-900">{record.action}</span>
                  </Td>
                  <Td>
                    <span className="font-mono text-xs text-stone-700">{record.entityId ?? '—'}</span>
                  </Td>
                  <Td>
                    <span className="font-mono text-xs text-stone-700">{record.actorUserId ?? 'System'}</span>
                    {record.actorRole ? (
                      <span className="ml-1 text-xs text-stone-500">({record.actorRole})</span>
                    ) : null}
                  </Td>
                  <Td>{record.reason ?? <span className="text-stone-400">—</span>}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </Card>
      )}
    </>
  );
}
