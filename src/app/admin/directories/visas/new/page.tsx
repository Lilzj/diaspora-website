import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { writeVisaAdvisory } from '@/lib/admin/authoring';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'New visa advisory' };

const input =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800';
const label = 'block text-xs font-bold uppercase tracking-wider text-stone-500';

/** One line per item, blank lines dropped. */
function lines(value: FormDataEntryValue | null): string[] {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Entry rules written by Diaspora.
 *
 * <p>Shown to members as "Posted by Diaspora platform admin" (decided 7 Oct 2026).</p>
 */
export default async function NewVisaAdvisoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { permitted } = await requirePermission('manageVisas', '/admin/directories/visas/new');

  if (!permitted) {
    return (
      <>
        <PageHeader title="New visa advisory" />
        <Failure status={403} message="Your account does not hold guides:intelligence:visas:manage." />
      </>
    );
  }

  async function save(formData: FormData): Promise<void> {
    'use server';

    const text = (name: string) => String(formData.get(name) ?? '').trim();
    const optional = (name: string) => text(name) || null;
    const back = (message: string): never =>
      redirect(`/admin/directories/visas/new?error=${encodeURIComponent(message)}`);

    const countryCode = text('countryCode').toUpperCase();
    const appliesTo = text('appliesToCountryCode').toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode)) back('Country must be a two-letter code, such as MU or GB.');
    if (appliesTo && !/^[A-Z]{2}$/.test(appliesTo)) {
      back('“Applies to” must be a two-letter code, or empty for every nationality.');
    }
    if (!text('title') || !text('summary')) back('An advisory needs a title and a summary.');

    const outcome = await writeVisaAdvisory(
      {
        countryCode,
        appliesToCountryCode: appliesTo || null,
        title: text('title'),
        summary: text('summary'),
        content: optional('content'),
        visaCategory: optional('visaCategory'),
        processingTime: optional('processingTime'),
        applicationUrl: optional('applicationUrl'),
        sourceUrl: optional('sourceUrl'),
        requirements: lines(formData.get('requirements')),
        documents: lines(formData.get('documents')),
      },
      text('intent') === 'publish'
    );

    if (!outcome.ok) back(outcome.message);

    revalidatePath('/admin/directories');
    redirect('/admin/directories?done=visa');
  }

  return (
    <>
      <PageHeader
        title="New visa advisory"
        lead="Members see this as “Posted by Diaspora platform admin”. Link the official page when there is one."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      <Card>
        <form action={save} className="space-y-4 px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Country entered
              <input name="countryCode" required maxLength={2} placeholder="GB" className={input} />
            </label>
            <label className={label}>
              Applies to nationality — empty for everyone
              <input name="appliesToCountryCode" maxLength={2} placeholder="MU" className={input} />
            </label>
            <label className={label}>
              Visa type — optional
              <input name="visaCategory" placeholder="Visitor" className={input} />
            </label>
          </div>

          <label className={label}>
            Title
            <input name="title" required maxLength={200} className={input} />
          </label>
          <label className={label}>
            Summary
            <input name="summary" required maxLength={500} className={input} />
          </label>
          <label className={label}>
            Details — optional
            <textarea name="content" rows={5} className={input} />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>
              Requirements — one per line
              <textarea name="requirements" rows={5} className={input} />
            </label>
            <label className={label}>
              Documents — one per line
              <textarea name="documents" rows={5} className={input} />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Processing time — optional
              <input name="processingTime" placeholder="About 3 weeks" className={input} />
            </label>
            <label className={label}>
              Where to apply — optional
              <input name="applicationUrl" type="url" placeholder="https://" className={input} />
            </label>
            <label className={label}>
              Source link — optional, shown to members
              <input name="sourceUrl" type="url" placeholder="https://" className={input} />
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
