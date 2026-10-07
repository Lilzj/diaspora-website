import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { noticeCategories, writeNotice } from '@/lib/admin/authoring';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'New notice' };

const SEVERITIES = ['Informational', 'Low', 'Medium', 'High', 'Critical'] as const;

const input =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800';
const label = 'block text-xs font-bold uppercase tracking-wider text-stone-500';

/**
 * A notice written by Diaspora.
 *
 * <p>
 * Members see it as "Posted by Diaspora platform admin", never as a
 * government's (decided 7 Oct 2026). A source is optional and shown when given.
 * </p>
 */
export default async function NewNoticePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { permitted } = await requirePermission('publishNotices', '/admin/notices/new');

  if (!permitted) {
    return (
      <>
        <PageHeader title="New notice" />
        <Failure status={403} message="Your account does not hold guides:intelligence:notices:publish." />
      </>
    );
  }

  const categories = await noticeCategories();

  async function save(formData: FormData): Promise<void> {
    'use server';

    const text = (name: string) => String(formData.get(name) ?? '').trim();
    const optional = (name: string) => text(name) || null;
    const back = (message: string): never =>
      redirect(`/admin/notices/new?error=${encodeURIComponent(message)}`);

    const countryCode = text('countryCode').toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode)) back('Country must be a two-letter code, such as MU or GB.');
    if (!text('title') || !text('summary') || !text('content')) {
      back('A notice needs a title, a summary and the full text.');
    }

    const expires = optional('expiresAt');
    const outcome = await writeNotice(
      {
        countryCode,
        categoryKey: text('categoryKey'),
        title: text('title'),
        summary: text('summary'),
        content: text('content'),
        severity: text('severity') || 'Informational',
        sourceUrl: optional('sourceUrl'),
        referenceNumber: optional('referenceNumber'),
        expiresAt: expires ? new Date(`${expires}T23:59:59Z`).toISOString() : null,
      },
      text('intent') === 'publish'
    );

    if (!outcome.ok) back(outcome.message);

    revalidatePath('/admin/notices');
    redirect(
      outcome.ok && outcome.data.published
        ? '/admin/notices?status=Published&done=published'
        : '/admin/notices?status=Draft&done=saved'
    );
  }

  return (
    <>
      <PageHeader
        title="New notice"
        lead="Members see this as “Posted by Diaspora platform admin”. It is never shown as coming from a government."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {!categories.ok ? <Failure message={categories.message} status={categories.status} /> : null}

      <Card>
        <form action={save} className="space-y-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Country
              <input name="countryCode" required maxLength={2} placeholder="MU" className={input} />
            </label>
            <label className={label}>
              Category
              <select name="categoryKey" required className={input}>
                {(categories.ok ? categories.data : []).map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={label}>
              Severity
              <select name="severity" defaultValue="Informational" className={input}>
                {SEVERITIES.map((severity) => (
                  <option key={severity}>{severity}</option>
                ))}
              </select>
            </label>
          </div>

          <label className={label}>
            Title
            <input name="title" required maxLength={200} className={input} />
          </label>
          <label className={label}>
            Summary — one or two sentences, shown on cards
            <input name="summary" required maxLength={500} className={input} />
          </label>
          <label className={label}>
            Full text
            <textarea name="content" required rows={8} className={input} />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Source link — optional, shown to members
              <input name="sourceUrl" type="url" placeholder="https://" className={input} />
            </label>
            <label className={label}>
              Reference — optional
              <input name="referenceNumber" className={input} />
            </label>
            <label className={label}>
              Expires — optional
              <input name="expiresAt" type="date" className={input} />
            </label>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-stone-100 pt-4">
            <button
              type="submit"
              name="intent"
              value="publish"
              className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600"
            >
              Publish now
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-50"
            >
              Save as draft
            </button>
          </div>
        </form>
      </Card>
    </>
  );
}
