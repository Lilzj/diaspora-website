import Link from 'next/link';

import { contentTypeLabel } from '@/lib/admin/moderation-reasons';

/**
 * Where a module page sends a moderator to act: the content's Trust case.
 *
 * <p>
 * <b>Since 7 Nov 2026 no module decides its own reports.</b> Hiding, removing,
 * restoring and resolving happen on the Trust case, with a reason code and a note
 * the owner reads, and a removal waits for a second member of staff. The module
 * pages are views of what was reported; this is the door out of each card.
 * </p>
 */
export function CaseLink({
  contentType,
  contentId,
  from,
  canModerate,
}: {
  /** A Trust content type — job, housing-listing, guide… — or null when no case can decide it. */
  contentType: string | null;
  contentId: string;
  /** The page to come back to. */
  from: string;
  /** Whether this session holds trust:moderate. */
  canModerate: boolean;
}) {
  if (!contentType) {
    return (
      <p className="border-t border-stone-100 bg-stone-50 px-5 py-3 text-sm text-stone-600">
        No module carries out decisions on this kind of content, so no Trust case can decide it.
      </p>
    );
  }

  if (!canModerate) {
    return (
      <p className="border-t border-stone-100 bg-stone-50 px-5 py-3 text-sm text-stone-600">
        Decisions are made on the content&apos;s Trust case, which needs
        <code className="mx-1 text-xs">trust:moderate</code>— your account does not hold it.
      </p>
    );
  }

  const query = new URLSearchParams({ type: contentType, id: contentId, from });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 bg-stone-50 px-5 py-3">
      <p className="max-w-xl text-xs leading-relaxed text-stone-600">
        Decided on the {contentTypeLabel(contentType).toLowerCase()}&apos;s Trust case: an outcome, a
        reason and a note the owner reads. A removal needs a second member of staff.
      </p>
      <Link
        href={`/admin/cases?${query}`}
        className="rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-bold text-white transition hover:bg-stone-800"
      >
        Open its Trust case
      </Link>
    </div>
  );
}
