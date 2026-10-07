import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';
import {
  archiveEmbassy,
  archiveVisaAdvisory,
  embassies,
  restoreEmbassy,
  restoreVisaAdvisory,
  visaAdvisories,
} from '@/lib/admin/directories';
import { countries } from '@/lib/admin/intelligence';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Directories' };

/**
 * The records a member acts on in the world.
 *
 * <p>
 * An embassy entry sends somebody to an address; a visa advisory makes them fill
 * in a form. Those are the two things on this platform where being wrong costs a
 * journey or an application fee, so the review here is not about the prose — it
 * is whether the record has been checked, whether it is attributed to a body
 * Trust confirmed, and whether the emergency number is actually there.
 * </p>
 *
 * <p>
 * A mission with no emergency number is the one worth finding: it is the field
 * somebody looks for at the worst moment, and its absence looks exactly like a
 * complete record until then.
 * </p>
 */
export default async function DirectoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ country?: string; error?: string; done?: string }>;
}) {
  const { country, error, done } = await searchParams;
  const { session, permitted } = await requirePermission(
    'manageIntelligenceDirectory',
    '/admin/directories'
  );

  const canEditVisas = holds(session.permissions, 'manageVisas');

  if (!permitted && !canEditVisas) {
    return (
      <>
        <PageHeader title="Directories" />
        <Failure
          status={403}
          message="Your account holds neither guides:intelligence:directory:manage nor guides:intelligence:visas:manage."
        />
      </>
    );
  }

  const known = await countries();
  const selected =
    country ?? (known.ok && known.data.length > 0 ? known.data[0].countryCode : undefined);

  const [missions, advisories] = await Promise.all([
    permitted && selected ? embassies({ serving: selected }) : null,
    canEditVisas && selected ? visaAdvisories(selected) : null,
  ]);

  const withoutEmergencyNumber =
    missions?.ok ? missions.data.items.filter((entry) => !entry.emergencyTelephone) : [];

  async function act(formData: FormData): Promise<void> {
    'use server';

    const id = String(formData.get('id') ?? '');
    const kind = String(formData.get('kind') ?? '');
    const restore = String(formData.get('restore') ?? '') === 'yes';
    const where = String(formData.get('country') ?? '');

    const back = (message: string): never =>
      redirect(
        `/admin/directories?country=${encodeURIComponent(where)}&error=${encodeURIComponent(message)}`
      );

    const outcome =
      kind === 'embassy'
        ? restore
          ? await restoreEmbassy(id)
          : await archiveEmbassy(id)
        : kind === 'visa'
          ? restore
            ? await restoreVisaAdvisory(id)
            : await archiveVisaAdvisory(id)
          : null;

    if (outcome === null) back('Choose what to do.');

    if (!outcome!.ok) {
      back(outcome!.message);
      return;
    }

    revalidatePath('/admin/directories');
    redirect(
      `/admin/directories?country=${encodeURIComponent(where)}&done=${restore ? 'restored' : 'withdrawn'}`
    );
  }

  return (
    <>
      <PageHeader
        title="Directories"
        lead="Where a member turns up in person, and what we told them the rules were. Being wrong here costs a journey."
      >
        <a href="/admin/directories/visas/new" className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600">
          New visa advisory
        </a>
        <a href="/admin/directories/embassies/new" className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600">
          New embassy
        </a>
      </PageHeader>

      {!known.ok ? (
        <Failure message={known.message} status={known.status} />
      ) : (
        <div className="mb-5">
          <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-stone-500">
            Serving nationals of
          </p>
          <div className="flex flex-wrap gap-1.5">
            {known.data.map((entry) => (
              <a
                key={entry.countryCode}
                href={`/admin/directories?country=${entry.countryCode}`}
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
          {done === 'visa'
            ? 'Visa advisory saved. Members see it as posted by Diaspora platform admin.'
            : done === 'embassy'
              ? 'Embassy saved. Members see it as posted by Diaspora platform admin.'
              : `Record ${done}.`}
        </p>
      ) : null}

      {withoutEmergencyNumber.length > 0 ? (
        <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>
            {withoutEmergencyNumber.length} mission
            {withoutEmergencyNumber.length === 1 ? ' has' : 's have'} no emergency number.
          </b>{' '}
          It is the field somebody looks for at the worst moment, and its absence looks exactly like
          a complete record until then.
        </p>
      ) : null}

      {missions ? (
        <section className="mb-7">
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Missions serving {selected}
          </h2>

          {!missions.ok ? (
            <Failure message={missions.message} status={missions.status} />
          ) : missions.data.items.length === 0 ? (
            <Empty
              title="No missions recorded"
              detail={`A member of ${selected} abroad has nowhere to be sent.`}
            />
          ) : (
            <div className="space-y-3">
              {missions.data.items.map((mission) => (
                <Card key={mission.embassyId}>
                  <div className="border-b border-stone-100 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip tone={mission.isVerified ? 'good' : 'warn'}>
                        {mission.isVerified ? 'Checked' : 'Unchecked'}
                      </Chip>
                      <Chip tone="info">in {mission.countryCode}</Chip>
                      {mission.offersEmergencyAssistance ? (
                        <Chip tone="neutral">Emergency help</Chip>
                      ) : null}
                      {mission.requiresAppointment ? (
                        <Chip tone="neutral">Appointment needed</Chip>
                      ) : null}
                    </div>

                    <p className="mt-2 text-base font-bold text-stone-900">{mission.name}</p>
                    <p className="mt-0.5 text-sm text-stone-700">
                      {mission.address ?? 'No address recorded'}
                      {mission.city ? `, ${mission.city}` : ''}
                    </p>

                    <p className="mt-1.5 text-xs text-stone-500">
                      {mission.telephone ?? 'no telephone'} ·{' '}
                      {mission.emergencyTelephone ? (
                        `emergency ${mission.emergencyTelephone}`
                      ) : (
                        <span className="font-bold text-amber-800">no emergency number</span>
                      )}
                      {mission.email ? ` · ${mission.email}` : ''}
                    </p>

                    {!mission.authorityId ? (
                      <p className="mt-1.5 text-xs text-stone-500">
                        Not attributed to an issuing authority.
                      </p>
                    ) : null}
                  </div>

                  <form action={act} className="bg-stone-50 px-5 py-3">
                    <input type="hidden" name="id" value={mission.embassyId} />
                    <input type="hidden" name="kind" value="embassy" />
                    <input type="hidden" name="country" value={selected ?? ''} />
                    <button
                      type="submit"
                      name="restore"
                      value="no"
                      className="rounded-lg border border-coral-300 bg-white px-3 py-1.5 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Withdraw it
                    </button>
                  </form>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {advisories ? (
        <section>
          <h2 className="mb-2.5 text-sm font-black uppercase tracking-wider text-stone-500">
            Visa advice about {selected}
          </h2>

          {!advisories.ok ? (
            <Failure message={advisories.message} status={advisories.status} />
          ) : advisories.data.items.length === 0 ? (
            <Empty
              title="No advisories"
              detail={`Nothing is published about entering ${selected}.`}
            />
          ) : (
            <div className="space-y-3">
              {advisories.data.items.map((advisory) => (
                <Card key={advisory.visaAdvisoryId}>
                  <div className="border-b border-stone-100 px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip tone={advisory.isOfficial ? 'good' : 'warn'}>
                        {advisory.isOfficial ? 'From the authority' : 'Our reading of it'}
                      </Chip>
                      <Chip tone="neutral">{advisory.status}</Chip>
                      {advisory.visaCategory ? (
                        <Chip tone="info">{advisory.visaCategory}</Chip>
                      ) : null}
                      <Chip tone="info">
                        {advisory.appliesToCountryCode
                          ? `for ${advisory.appliesToCountryCode} passports`
                          : 'any passport'}
                      </Chip>
                    </div>

                    <p className="mt-2 text-base font-bold text-stone-900">{advisory.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">
                      {advisory.summary}
                    </p>
                    <p className="mt-1.5 text-xs text-stone-500">
                      Attributed to {advisory.authorityName}
                    </p>
                  </div>

                  <form action={act} className="bg-stone-50 px-5 py-3">
                    <input type="hidden" name="id" value={advisory.visaAdvisoryId} />
                    <input type="hidden" name="kind" value="visa" />
                    <input type="hidden" name="country" value={selected ?? ''} />
                    <button
                      type="submit"
                      name="restore"
                      value="no"
                      className="rounded-lg border border-coral-300 bg-white px-3 py-1.5 text-sm font-bold text-coral-700 transition hover:bg-coral-50"
                    >
                      Withdraw it
                    </button>
                  </form>
                </Card>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </>
  );
}
