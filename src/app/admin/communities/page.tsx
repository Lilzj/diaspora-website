import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { Chip, Empty, Failure, PageHeader, TableWrap, Td, Th, When } from '@/components/admin/Shell';
import {
  communityTypeLabel,
  isPlatformAdministrator,
  openCommunity,
  pendingCommunities,
} from '@/lib/admin/communities';
import { requireStaff } from '@/lib/admin/guard';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'New communities' };

/**
 * New communities, waiting for Diaspora to open them.
 *
 * <p>
 * The member who starts a community is told Diaspora reviews it before anyone else
 * can find or join it. Until this page there was nowhere to do that review: the
 * platform could open a community but listed none of the ones waiting, so every
 * community a member started stayed "being set up" for good. Opening is a platform
 * administrator's act — the platform refuses anyone else — so this page says so
 * rather than showing a list whose one button would answer 403.
 * </p>
 */
export default async function NewCommunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; opened?: string }>;
}) {
  const { error, opened } = await searchParams;
  const session = await requireStaff('/admin/communities');

  if (!isPlatformAdministrator(session.role)) {
    return (
      <>
        <PageHeader title="New communities" />
        <Failure
          status={403}
          message="Opening a community is for platform administrators (the Admin or SuperAdmin role). The platform refuses everyone else, so this queue is not yours to work."
        />
      </>
    );
  }

  const result = await pendingCommunities();

  async function open(formData: FormData) {
    'use server';

    const id = String(formData.get('communityId') ?? '');
    const name = String(formData.get('communityName') ?? '');

    if (!id) return;

    const outcome = await openCommunity(id);

    // The platform's reason, shown as it gave it: somebody else having opened the
    // same community a moment earlier answers with a refusal, and a page that
    // re-rendered regardless would read as though this click had done it.
    if (!outcome.ok) {
      redirect(`/admin/communities?error=${encodeURIComponent(outcome.message)}`);
    }

    revalidatePath('/admin/communities');
    revalidatePath('/admin');
    redirect(`/admin/communities?opened=${encodeURIComponent(name)}`);
  }

  return (
    <>
      <PageHeader
        title="New communities"
        lead="Communities members have started, waiting for Diaspora to open them, oldest first. Until one is opened only its owner can see it; opening lets members find it in the directory, or join through its link if it is unlisted."
      />

      {error ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-coral-300 bg-coral-50 px-4 py-3 text-sm font-medium text-coral-700"
        >
          {error}
        </p>
      ) : null}

      {opened ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700"
        >
          “{opened}” is open. Members can find it in the directory now, or join through its link if it is unlisted.
        </p>
      ) : null}

      {!result.ok ? (
        <Failure status={result.status} message={result.message} />
      ) : result.data.length === 0 ? (
        <Empty
          title="No community is waiting to be opened."
          detail="When a member starts one, it appears here until an administrator opens it."
        />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Started</Th>
              <Th>Community</Th>
              <Th>Kind</Th>
              <Th>Who can find it</Th>
              <Th>Started by</Th>
              <Th>{''}</Th>
            </tr>
          </thead>
          <tbody>
            {result.data.map(({ community, ownerName }) => {
              const origin = [community.origin.countryCode, community.origin.regionName]
                .filter(Boolean)
                .join(' · ');

              return (
                <tr key={community.id} className="align-top hover:bg-stone-50">
                  <Td>
                    <When iso={community.createdAt} />
                  </Td>
                  <Td>
                    <span className="font-semibold text-stone-900">{community.name}</span>
                    {community.tagline ? (
                      <p className="mt-0.5 max-w-sm text-stone-600">{community.tagline}</p>
                    ) : null}
                    {community.description ? (
                      <p className="mt-1 max-w-sm text-xs text-stone-500">{community.description}</p>
                    ) : null}
                    <p className="mt-1 font-mono text-[11px] text-stone-400">{community.slug}</p>
                  </Td>
                  <Td>
                    {communityTypeLabel(community.type)}
                    {origin ? <span className="ml-1.5 text-stone-500">{origin}</span> : null}
                  </Td>
                  <Td>
                    <Chip tone={community.visibility === 'Public' ? 'info' : 'neutral'}>
                      {community.visibility}
                    </Chip>
                  </Td>
                  <Td>{ownerName ?? <span className="text-stone-500">A member</span>}</Td>
                  <Td className="text-right">
                    <form action={open}>
                      <input type="hidden" name="communityId" value={community.id} />
                      <input type="hidden" name="communityName" value={community.name} />
                      <button
                        type="submit"
                        className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-stone-800"
                      >
                        Open
                      </button>
                    </form>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
    </>
  );
}
