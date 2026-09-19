import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  TEMPLATE_STATUSES,
  deactivateTemplate,
  notificationAnalytics,
  percent,
  publishTemplate,
  templates,
} from '@/lib/admin/notifications';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Notifications' };

/**
 * The words the platform sends, and how they land.
 *
 * <p>
 * Two surfaces that belong on one page. The rates say whether messages are
 * arriving; the catalogue says what they said. A wording nobody opens is a
 * template problem and a channel nobody receives on is a delivery one — the
 * split by channel is what tells them apart, and it is the number worth reading
 * first.
 * </p>
 *
 * <p>
 * There is no queue of failed deliveries. The platform's delivery route takes a
 * notification identifier, so it answers "what happened to this one" rather than
 * "what is broken"; the rates here are the standing signal instead.
 * </p>
 */
export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; days?: string; error?: string; done?: string }>;
}) {
  const { status, days, error, done } = await searchParams;
  const active = TEMPLATE_STATUSES.includes(status as (typeof TEMPLATE_STATUSES)[number])
    ? (status as string)
    : 'Published';

  const window = days === '30' ? 30 : days === '1' ? 1 : 7;

  const { session, permitted } = await requirePermission('templatesRead', '/admin/notifications');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Notifications" />
        <Failure status={403} message="Your account does not hold notifications.templates:read." />
      </>
    );
  }

  const canPublish = holds(session.permissions, 'templatesPublish');
  const canReadRates = holds(session.permissions, 'notificationAnalyticsRead');

  const [catalogue, rates] = await Promise.all([
    templates(active),
    canReadRates ? notificationAnalytics(window) : null,
  ]);

  async function decide(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/notifications?error=${encodeURIComponent(message)}`);

    const templateId = String(formData.get('templateId') ?? '');
    const intent = String(formData.get('intent') ?? '');

    const outcome =
      intent === 'publish'
        ? await publishTemplate(templateId)
        : intent === 'deactivate'
          ? await deactivateTemplate(templateId)
          : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/notifications');
    redirect(`/admin/notifications?done=${intent}`);
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        lead="Whether messages are arriving, and what they say when they do."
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
          {done === 'publish'
            ? 'Template published. The version it replaces is retired.'
            : 'Template retired. Messages already sent are untouched.'}
        </p>
      ) : null}

      {rates ? (
        <section className="mb-7">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-black uppercase tracking-wider text-stone-500">
              How they land
            </h2>
            <div className="flex gap-1.5">
              {[1, 7, 30].map((entry) => (
                <a
                  key={entry}
                  href={`/admin/notifications?status=${active}&days=${entry}`}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                    window === entry
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
                  }`}
                >
                  {entry === 1 ? '24 hours' : `${entry} days`}
                </a>
              ))}
            </div>
          </div>

          {!rates.ok ? (
            <Failure message={rates.message} status={rates.status} />
          ) : (
            <Card>
              <div className="grid grid-cols-2 gap-px bg-stone-100 sm:grid-cols-4">
                {[
                  { label: 'Delivered', value: percent(rates.data.deliveryRate) },
                  { label: 'Opened', value: percent(rates.data.openRate) },
                  { label: 'Failed', value: percent(rates.data.failureRate) },
                  { label: 'Sent', value: rates.data.created.toLocaleString('en-GB') },
                ].map((cell) => (
                  <div key={cell.label} className="bg-white px-5 py-4">
                    <p className="text-2xl font-black tabular-nums text-stone-900">{cell.value}</p>
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      {cell.label}
                    </p>
                  </div>
                ))}
              </div>

              {rates.data.byChannel.length > 0 ? (
                <TableWrap>
                  <thead>
                    <tr>
                      <Th>Channel</Th>
                      <Th>Queued</Th>
                      <Th>Delivered</Th>
                      <Th>Opened</Th>
                      <Th>Failed</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {rates.data.byChannel.map((channel) => (
                      <tr key={channel.key}>
                        <Td>
                          <span className="font-bold text-stone-900">{channel.key}</span>
                        </Td>
                        <Td className="tabular-nums">{channel.queued.toLocaleString('en-GB')}</Td>
                        <Td className="tabular-nums">{percent(channel.deliveryRate)}</Td>
                        <Td className="tabular-nums">{percent(channel.openRate)}</Td>
                        <Td>
                          {channel.failed > 0 ? (
                            <Chip tone="bad">{channel.failed.toLocaleString('en-GB')}</Chip>
                          ) : (
                            <span className="text-stone-400">none</span>
                          )}
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              ) : null}

              {rates.data.isTruncated ? (
                <p className="border-t border-stone-100 px-5 py-3 text-sm text-amber-800">
                  The row cap was reached, so this window is narrower than the one asked for.
                </p>
              ) : null}

              {rates.data.retries > 0 ? (
                <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
                  {rates.data.retries.toLocaleString('en-GB')} retries in this window.
                  {rates.data.suppressed > 0
                    ? ` ${rates.data.suppressed.toLocaleString('en-GB')} suppressed by somebody's preferences — not a failure.`
                    : null}
                </p>
              ) : null}
            </Card>
          )}
        </section>
      ) : null}

      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-black uppercase tracking-wider text-stone-500">
          What they say
        </h2>
        <div className="flex gap-1.5">
          {TEMPLATE_STATUSES.map((entry) => (
            <a
              key={entry}
              href={`/admin/notifications?status=${entry}&days=${window}`}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                active === entry
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {entry}
            </a>
          ))}
        </div>
      </div>

      {!catalogue.ok ? (
        <Failure message={catalogue.message} status={catalogue.status} />
      ) : catalogue.data.items.length === 0 ? (
        <Empty
          title={`No ${active.toLowerCase()} templates`}
          detail="No message template sits at this status."
        />
      ) : (
        <div className="space-y-3">
          {catalogue.data.items.map((template) => (
            <Card key={template.id}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip
                    tone={
                      template.status === 'Published'
                        ? 'good'
                        : template.status === 'Draft'
                          ? 'warn'
                          : 'neutral'
                    }
                  >
                    {template.status}
                  </Chip>
                  <Chip tone="info">v{template.version}</Chip>
                  <Chip tone="neutral">{template.categoryKey}</Chip>
                  <Chip tone="info">{template.priority}</Chip>
                  <Chip tone="info">
                    {template.localizations.length} language
                    {template.localizations.length === 1 ? '' : 's'}
                  </Chip>
                </div>

                <p className="mt-2 font-mono text-sm font-bold text-stone-900">{template.key}</p>
                {template.description ? (
                  <p className="mt-1 text-sm text-stone-700">{template.description}</p>
                ) : null}
                {template.publishedAt ? (
                  <p className="mt-1 text-xs text-stone-500">
                    Published <When iso={template.publishedAt} />
                  </p>
                ) : null}
              </div>

              {template.localizations.slice(0, 2).map((copy) => (
                <div key={copy.language} className="border-b border-stone-100 px-5 py-3">
                  <p className="text-[11px] font-black uppercase tracking-wider text-stone-500">
                    {copy.language}
                    {copy.language === template.defaultLanguage ? ' · default' : ''}
                  </p>
                  <p className="mt-1 text-sm font-bold text-stone-900">{copy.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-stone-700">{copy.body}</p>
                </div>
              ))}

              {canPublish ? (
                <form action={decide} className="flex gap-2 bg-stone-50 px-5 py-4">
                  <input type="hidden" name="templateId" value={template.id} />

                  {template.status === 'Published' ? (
                    <button
                      type="submit"
                      name="intent"
                      value="deactivate"
                      className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Retire it
                    </button>
                  ) : (
                    <button
                      type="submit"
                      name="intent"
                      value="publish"
                      className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                    >
                      Publish it
                    </button>
                  )}
                </form>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
