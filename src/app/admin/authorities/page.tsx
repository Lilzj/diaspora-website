import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import {
  archiveAuthority,
  authorities,
  countries,
  restoreAuthority,
  submitAuthorityVerification,
} from '@/lib/admin/intelligence';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Issuing authorities' };

/**
 * The bodies the platform quotes.
 *
 * <p>
 * A notice is attributed to an authority, and the platform refuses to publish one
 * naming a body Trust has not confirmed. So an unverified authority is not an
 * untidy record — it is a queue of notices that cannot go out, sitting behind a
 * name nobody has checked. That is what this page is for.
 * </p>
 *
 * <p>
 * One country at a time, because the platform's route is per country and there is
 * no way to ask which authorities are blocked everywhere.
 * </p>
 */
export default async function AuthoritiesPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; error?: string; done?: string }>;
}) {
  const { country, error, done } = await searchParams;

  const { permitted } = await requirePermission('manageAuthorities', '/admin/authorities');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Issuing authorities" />
        <Failure
          status={403}
          message="Your account does not hold guides:intelligence:authorities:manage."
        />
      </>
    );
  }

  const known = await countries();
  const selected =
    country ?? (known.ok && known.data.length > 0 ? known.data[0].countryCode : undefined);

  const listed = selected ? await authorities(selected) : null;

  async function act(formData: FormData): Promise<void> {
    'use server';

    const authorityId = String(formData.get('authorityId') ?? '');
    const intent = String(formData.get('intent') ?? '');
    const notes = String(formData.get('notes') ?? '').trim();
    const where = String(formData.get('country') ?? '');

    const back = (message: string): never =>
      redirect(
        `/admin/authorities?country=${encodeURIComponent(where)}&error=${encodeURIComponent(message)}`
      );

    const outcome =
      intent === 'verify'
        ? await submitAuthorityVerification(authorityId, notes)
        : intent === 'archive'
          ? await archiveAuthority(authorityId)
          : intent === 'restore'
            ? await restoreAuthority(authorityId)
            : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/authorities');
    redirect(`/admin/authorities?country=${encodeURIComponent(where)}&done=${intent}`);
  }

  return (
    <>
      <PageHeader
        title="Issuing authorities"
        lead="The bodies notices are attributed to. Nothing publishes in a body's name until Trust has confirmed it."
      />

      {!known.ok ? (
        <Failure message={known.message} status={known.status} />
      ) : (
        <div className="mb-5 flex flex-wrap gap-1.5">
          {known.data.map((entry) => (
            <a
              key={entry.countryCode}
              href={`/admin/authorities?country=${entry.countryCode}`}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                selected === entry.countryCode
                  ? 'border-stone-900 bg-stone-900 text-white'
                  : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-50'
              }`}
            >
              {entry.countryCode}
            </a>
          ))}
        </div>
      )}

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
          {done === 'verify'
            ? 'Claim raised. Trust decides it; nothing here confirms a body.'
            : done === 'archive'
              ? 'Withdrawn. No notice may name it now.'
              : 'Restored.'}
        </p>
      ) : null}

      {!listed ? (
        <Empty title="Pick a country" detail="The platform lists authorities one country at a time." />
      ) : !listed.ok ? (
        <Failure message={listed.message} status={listed.status} />
      ) : listed.data.length === 0 ? (
        <Empty
          title={`No authorities recorded for ${selected}`}
          detail="No notice can be published for this country until a body is recorded and confirmed."
        />
      ) : (
        <div className="space-y-3">
          {listed.data.map((authority) => (
            <Card key={authority.issuingAuthorityId}>
              <div className="border-b border-stone-100 px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Chip tone={authority.isVerified ? 'good' : 'warn'}>
                    {authority.isVerified ? 'Confirmed by Trust' : 'Unconfirmed'}
                  </Chip>
                  <Chip tone="neutral">{authority.authorityType}</Chip>
                  <Chip tone="info">{authority.countryCode}</Chip>
                  {!authority.isActive ? <Chip tone="bad">Withdrawn</Chip> : null}
                </div>

                <p className="mt-2 text-base font-bold text-stone-900">
                  {authority.name}
                  {authority.shortName ? (
                    <span className="ml-2 text-sm font-medium text-stone-500">
                      {authority.shortName}
                    </span>
                  ) : null}
                </p>

                {authority.description ? (
                  <p className="mt-1 text-sm leading-relaxed text-stone-700">
                    {authority.description}
                  </p>
                ) : null}

                <p className="mt-1.5 text-xs text-stone-500">
                  {authority.website ?? 'No website recorded'}
                  {authority.contactEmail ? ` · ${authority.contactEmail}` : ''}
                  {authority.verifiedAt ? (
                    <>
                      {' · confirmed '}
                      <When iso={authority.verifiedAt} />
                    </>
                  ) : null}
                </p>

                {!authority.isVerified && authority.isActive ? (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
                    No notice can be published naming this body until Trust confirms it.
                  </p>
                ) : null}
              </div>

              <form
                action={act}
                className="flex flex-wrap items-end gap-3 border-t border-stone-100 bg-stone-50 px-5 py-4"
              >
                <input type="hidden" name="authorityId" value={authority.issuingAuthorityId} />
                <input type="hidden" name="country" value={selected ?? ''} />

                <label className="min-w-[18rem] flex-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                  Note for the reviewer
                  <input
                    name="notes"
                    className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800"
                    placeholder="Where you checked this body is real."
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  {!authority.isVerified ? (
                    <button
                      type="submit"
                      name="intent"
                      value="verify"
                      className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                    >
                      Raise a claim with Trust
                    </button>
                  ) : null}

                  {authority.isActive ? (
                    <button
                      type="submit"
                      name="intent"
                      value="archive"
                      className="rounded-lg border border-coral-300 bg-white px-3.5 py-2 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Withdraw it
                    </button>
                  ) : (
                    <button
                      type="submit"
                      name="intent"
                      value="restore"
                      className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
                    >
                      Put it back
                    </button>
                  )}
                </div>
              </form>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
