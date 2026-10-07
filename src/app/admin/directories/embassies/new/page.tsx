import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { writeEmbassy } from '@/lib/admin/authoring';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'New embassy or consulate' };

const input =
  'mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium normal-case tracking-normal text-stone-800';
const label = 'block text-xs font-bold uppercase tracking-wider text-stone-500';
const check = 'flex items-center gap-2 text-sm font-medium text-stone-700';

const SERVICES = [
  ['offersPassportServices', 'Passports'],
  ['offersVisaServices', 'Visas'],
  ['offersConsularServices', 'Consular help'],
  ['offersEmergencyAssistance', 'Emergency assistance'],
  ['requiresAppointment', 'Appointment needed'],
] as const;

/**
 * A mission recorded by Diaspora.
 *
 * <p>Shown to members as "Posted by Diaspora platform admin" (decided 7 Oct 2026).</p>
 */
export default async function NewEmbassyPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { permitted } = await requirePermission(
    'manageIntelligenceDirectory',
    '/admin/directories/embassies/new'
  );

  if (!permitted) {
    return (
      <>
        <PageHeader title="New embassy or consulate" />
        <Failure status={403} message="Your account does not hold guides:intelligence:directory:manage." />
      </>
    );
  }

  async function save(formData: FormData): Promise<void> {
    'use server';

    const text = (name: string) => String(formData.get(name) ?? '').trim();
    const optional = (name: string) => text(name) || null;
    const ticked = (name: string) => formData.get(name) === 'on';
    const back = (message: string): never =>
      redirect(`/admin/directories/embassies/new?error=${encodeURIComponent(message)}`);

    const countryCode = text('countryCode').toUpperCase();
    const servesCountryCode = text('servesCountryCode').toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode) || !/^[A-Z]{2}$/.test(servesCountryCode)) {
      back('Both countries must be two-letter codes, such as MU and GB.');
    }
    if (!text('name')) back('A mission needs a name.');

    const outcome = await writeEmbassy({
      countryCode,
      servesCountryCode,
      name: text('name'),
      city: optional('city'),
      address: optional('address'),
      telephone: optional('telephone'),
      emergencyTelephone: optional('emergencyTelephone'),
      email: optional('email'),
      website: optional('website'),
      appointmentUrl: optional('appointmentUrl'),
      requiresAppointment: ticked('requiresAppointment'),
      offersPassportServices: ticked('offersPassportServices'),
      offersVisaServices: ticked('offersVisaServices'),
      offersConsularServices: ticked('offersConsularServices'),
      offersEmergencyAssistance: ticked('offersEmergencyAssistance'),
    });

    if (!outcome.ok) back(outcome.message);

    revalidatePath('/admin/directories');
    redirect('/admin/directories?done=embassy');
  }

  return (
    <>
      <PageHeader
        title="New embassy or consulate"
        lead="Members see this as “Posted by Diaspora platform admin”."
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
              Located in
              <input name="countryCode" required maxLength={2} placeholder="MU" className={input} />
            </label>
            <label className={label}>
              Represents
              <input name="servesCountryCode" required maxLength={2} placeholder="NG" className={input} />
            </label>
            <label className={label}>
              City
              <input name="city" className={input} />
            </label>
          </div>

          <label className={label}>
            Name
            <input name="name" required maxLength={200} className={input} />
          </label>
          <label className={label}>
            Address
            <input name="address" className={input} />
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className={label}>
              Telephone
              <input name="telephone" className={input} />
            </label>
            <label className={label}>
              Emergency line
              <input name="emergencyTelephone" className={input} />
            </label>
            <label className={label}>
              Email
              <input name="email" type="email" className={input} />
            </label>
            <label className={label}>
              Website
              <input name="website" type="url" placeholder="https://" className={input} />
            </label>
            <label className={label}>
              Appointment link
              <input name="appointmentUrl" type="url" placeholder="https://" className={input} />
            </label>
          </div>

          <fieldset className="flex flex-wrap gap-4">
            {SERVICES.map(([name, text]) => (
              <label key={name} className={check}>
                <input type="checkbox" name={name} />
                {text}
              </label>
            ))}
          </fieldset>

          <div className="border-t border-stone-100 pt-4">
            <button
              type="submit"
              className="rounded-lg bg-teal-500 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-teal-600"
            >
              Save
            </button>
          </div>
        </form>
      </Card>
    </>
  );
}
