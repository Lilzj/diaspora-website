import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import { fileSize, quarantine, releaseQuarantine, requeueProcessing } from '@/lib/admin/media';
import { RequiredWhen } from '@/components/admin/RequiredWhen';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Quarantine' };

/**
 * Files a scanner refused.
 *
 * <p>
 * Each row is a member's upload that silently did not appear — so the queue is
 * oldest first, and the longest wait is the one nobody has looked at. Releasing
 * one overrides a security control and takes a reason the platform keeps.
 * </p>
 *
 * <p>
 * Nothing here is previewed. A quarantined file has nothing servable behind it,
 * and a page that offered a thumbnail of a file the scanner called infected would
 * be asking the browser to open it.
 * </p>
 */
export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { session, permitted } = await requirePermission('mediaAdminister', '/admin/media');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Quarantine" />
        <Failure status={403} message="Your account does not hold media:administer." />
      </>
    );
  }

  const canAct = holds(session.permissions, 'mediaManageProcessing');
  const result = await quarantine();

  async function act(formData: FormData): Promise<void> {
    'use server';

    const back = (message: string): never =>
      redirect(`/admin/media?error=${encodeURIComponent(message)}`);

    const mediaId = String(formData.get('mediaId') ?? '');
    const intent = String(formData.get('intent') ?? '');
    const reason = String(formData.get('reason') ?? '').trim();

    if (intent === 'release' && !reason) {
      back('Releasing a flagged file takes a reason. It is what explains this in six months.');
    }

    const outcome =
      intent === 'release'
        ? await releaseQuarantine(mediaId, reason)
        : intent === 'requeue'
          ? await requeueProcessing(mediaId)
          : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/media');
    redirect(`/admin/media?done=${intent}`);
  }

  return (
    <>
      <PageHeader
        title="Quarantine"
        lead="Files a scanner refused, oldest first. Each one is a member's upload that never appeared."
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
          {done === 'release' ? 'File released. The reason is on the record.' : 'Processing requeued.'}
        </p>
      ) : null}

      {!canAct ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          You can read this queue but not act on it — that needs
          <code className="mx-1 text-xs">media:processing:manage</code>.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : result.data.length === 0 ? (
        <Empty title="Nothing quarantined" detail="No upload has been refused by a scanner." />
      ) : (
        <div className="space-y-4">
          {result.data.map((file) => (
            <Card key={file.mediaId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone="bad">{file.scanStatus}</Chip>
                  <Chip tone="neutral">{file.kind}</Chip>
                  <Chip tone="info">{fileSize(file.sizeBytes)}</Chip>
                  <Chip tone={file.ownerType === 'Unassigned' ? 'warn' : 'neutral'}>
                    {file.ownerType === 'Unassigned' ? 'Attached to nothing' : file.ownerType}
                  </Chip>
                </div>

                <p className="mt-2 break-all font-mono text-sm font-bold text-stone-900">
                  {file.fileName}
                </p>

                {file.threatName ? (
                  <p className="mt-1.5 text-sm text-coral-700">
                    {file.scanner ?? 'The scanner'} reported{' '}
                    <span className="font-bold">{file.threatName}</span>
                    {file.scannedAt ? (
                      <>
                        {' '}
                        <When iso={file.scannedAt} />
                      </>
                    ) : null}
                    .
                  </p>
                ) : (
                  <p className="mt-1.5 text-sm text-stone-600">
                    {file.scanner ?? 'A scanner'} refused it without naming what it found.
                  </p>
                )}

                <p className="mt-2 text-xs text-stone-500">
                  {file.contentType} · uploaded <When iso={file.createdAt} /> by{' '}
                  <code className="text-[11px]">{file.uploadedBy}</code>
                  {file.ownerId ? (
                    <>
                      {' · attached to '}
                      <code className="text-[11px]">{file.ownerId}</code>
                    </>
                  ) : null}
                </p>
              </div>

              {canAct ? (
                <form
                  action={act}
                  className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
                >
                  <input type="hidden" name="mediaId" value={file.mediaId} />

                  <label className="min-w-[18rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                    Reason — required to release, and kept
                    <input
                      name="reason"
                      className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                      placeholder="Why this file is safe after all."
                    />
                  <RequiredWhen
                    field="reason"
                    button="intent"
                    when={['release']}
                    hint="Releasing a flagged file takes a reason. It is what explains this in six months."
                  />
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      name="intent"
                      value="requeue"
                      className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Scan it again
                    </button>
                    <button
                      type="submit"
                      name="intent"
                      value="release"
                      className="rounded-lg border border-coral-300 bg-white px-3.5 py-2 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Let it through
                    </button>
                  </div>
                </form>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
