import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Card, Chip, Empty, Failure, PageHeader } from '@/components/admin/Shell';
import { requirePermission } from '@/lib/admin/guard';
import { approveNeighbourhood, neighbourhoodDashboard } from '@/lib/admin/neighbourhoods';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Neighbourhoods' };

interface Summary {
  areaId: string;
  name: string;
  slug: string;
  countryCode: string;
  cityName: string | null;
  description: string | null;
  listingCount: number;
  insightCount: number;
  isApproved: boolean;
  completeness: number;
}

interface Dashboard {
  totalProfiles: number;
  approvedProfiles: number;
  needingReview: number;
  emptyProfilesWithListings: number;
  pendingInsights: number;
  mostActive: Summary[];
  leastComplete: Summary[];
}

/**
 * Neighbourhood profiles, and the sign-off that publishes one.
 *
 * <p>
 * Profiles are written by staff and land unapproved, so approving is a second
 * pair of eyes on our own work rather than a judgement on a member's. The number
 * worth acting on is not the unapproved count: it is the places that have homes
 * listed in them and nothing written about them, because those are the pages a
 * member reaches and finds empty.
 * </p>
 */
export default async function NeighbourhoodsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; done?: string }>;
}) {
  const { error, done } = await searchParams;
  const { permitted } = await requirePermission('neighbourhoodManage', '/admin/neighbourhoods');

  if (!permitted) {
    return (
      <>
        <PageHeader title="Neighbourhoods" />
        <Failure status={403} message="Your account does not hold housing:neighborhood:manage." />
      </>
    );
  }

  const result = (await neighbourhoodDashboard()) as
    | { ok: true; data: Dashboard }
    | { ok: false; status: number; message: string };

  async function approve(formData: FormData): Promise<void> {
    'use server';

    const areaId = String(formData.get('areaId') ?? '');

    const outcome = await approveNeighbourhood(areaId);

    if (!outcome.ok) {
      redirect(`/admin/neighbourhoods?error=${encodeURIComponent(outcome.message)}`);
    }

    revalidatePath('/admin/neighbourhoods');
    redirect('/admin/neighbourhoods?done=1');
  }

  return (
    <>
      <PageHeader
        title="Neighbourhoods"
        lead="What is written, what is waiting, and the places members reach and find empty."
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
          Profile signed off.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure message={result.message} status={result.status} />
      ) : (
        <>
          <Card>
            <div className="grid grid-cols-2 gap-px bg-stone-100 sm:grid-cols-5">
              {[
                { label: 'Profiles', value: result.data.totalProfiles },
                { label: 'Approved', value: result.data.approvedProfiles },
                { label: 'Needing review', value: result.data.needingReview },
                { label: 'Listed but unwritten', value: result.data.emptyProfilesWithListings },
                { label: 'Insights waiting', value: result.data.pendingInsights },
              ].map((cell) => (
                <div key={cell.label} className="bg-white px-5 py-4">
                  <p className="text-2xl font-black tabular-nums text-stone-900">{cell.value}</p>
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    {cell.label}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <h2 className="mb-2.5 mt-6 text-sm font-black uppercase tracking-wider text-stone-500">
            Least complete, with members already there
          </h2>

          {result.data.leastComplete.length === 0 ? (
            <Empty title="Nothing thin" detail="Every place with listings has something written." />
          ) : (
            <div className="space-y-3">
              {result.data.leastComplete.map((area) => (
                <Card key={area.areaId}>
                  <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Chip tone={area.isApproved ? 'good' : 'warn'}>
                          {area.isApproved ? 'Published' : 'Unapproved'}
                        </Chip>
                        <Chip tone="info">{area.countryCode}</Chip>
                        <Chip tone="neutral">
                          {Math.round(area.completeness * 100)}% written
                        </Chip>
                      </div>
                      <p className="mt-2 text-base font-bold text-stone-900">{area.name}</p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {area.cityName ? `${area.cityName} · ` : ''}
                        {area.listingCount} listing{area.listingCount === 1 ? '' : 's'} ·{' '}
                        {area.insightCount} insight{area.insightCount === 1 ? '' : 's'}
                      </p>
                    </div>

                    {!area.isApproved ? (
                      <form action={approve}>
                        <input type="hidden" name="areaId" value={area.areaId} />
                        <button
                          type="submit"
                          className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
                        >
                          Sign it off
                        </button>
                      </form>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
