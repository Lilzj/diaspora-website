import { accountActions } from './account-actions';
import { campaignQueue } from './advertising';
import { PENDING_LIMIT, pendingCommunities } from './communities';
import { communityLifeReports } from './events';
import { jobReports } from './jobs';
import { guideQueue, housingReports, marketplaceReports } from './listings';
import { quarantine } from './media';
import { moderationQueue } from './moderation';
import type { NavSection } from './nav';
import { neighbourhoodDashboard } from './neighbourhoods';
import { noticeQueue } from './notices';
import { pendingRefunds } from './refunds';
import { appealQueue, triageQueue, verificationQueue } from './trust';
import { CREATOR_QUEUE_LIMIT, creatorApplications } from './creator-applications';

/**
 * How many are waiting, per queue — or an honest refusal to say.
 *
 * <p>
 * The console's front page is deliberately not a metrics dashboard: numbers
 * nobody acts on are decoration. The number waiting in a queue is the exception,
 * because it is the one number a reviewer acts on immediately — it decides where
 * they go first, which is the only question that page exists to answer.
 * </p>
 * <p>
 * <b>The hard part is not fetching it, it is not lying about it.</b> Six of
 * these routes cannot give a total at all: `ReportPage` and `NoticePage` carry
 * items and a cursor and nothing else, and the list routes cap at 25 or 50, so
 * the length of what comes back is a floor rather than a count. Printing that
 * floor as a total would put "50" on a queue of four hundred. So a count is one
 * of three things and the page renders each differently.
 * </p>
 */
export type QueueCount =
  /** The route said so. */
  | { kind: 'exact'; waiting: number }
  /** At least this many; the route capped the answer. Rendered as `25+`. */
  | { kind: 'atLeast'; waiting: number }
  /**
   * The request failed, or this route cannot say.
   *
   * Rendered as nothing at all, never as zero. A queue nobody could reach looks
   * exactly like a queue with nothing in it, and the difference is the whole
   * point: one means go and do something else, the other means go and find out
   * why.
   */
  | { kind: 'unknown' };

const UNKNOWN: QueueCount = { kind: 'unknown' };

/** A route that reports its own total. */
function fromTotal(result: { ok: boolean; data?: { totalCount?: number | null } }): QueueCount {
  if (!result.ok) return UNKNOWN;

  const total = result.data?.totalCount;

  return typeof total === 'number' ? { kind: 'exact', waiting: total } : UNKNOWN;
}

/**
 * A route that returns a capped page.
 *
 * Exact while the page is short of its cap — there cannot be more than came
 * back — and a floor once it is full or the route admits to more.
 */
function fromPage(
  result: { ok: boolean; data?: { items?: unknown[]; hasMore?: boolean; nextCursor?: string | null; totalCount?: number | null } },
  cap: number
): QueueCount {
  if (!result.ok || !result.data) return UNKNOWN;

  const total = result.data.totalCount;

  if (typeof total === 'number') return { kind: 'exact', waiting: total };

  const items = result.data.items;

  if (!Array.isArray(items)) return UNKNOWN;

  const more = result.data.hasMore === true || Boolean(result.data.nextCursor);

  return more || items.length >= cap
    ? { kind: 'atLeast', waiting: items.length }
    : { kind: 'exact', waiting: items.length };
}

/** A route that returns a bare capped array. */
function fromList(result: { ok: boolean; data?: unknown }, cap: number): QueueCount {
  if (!result.ok || !Array.isArray(result.data)) return UNKNOWN;

  return result.data.length >= cap
    ? { kind: 'atLeast', waiting: result.data.length }
    : { kind: 'exact', waiting: result.data.length };
}

/**
 * Each queue, asked the way its own page asks it.
 *
 * <p>
 * <b>The filter has to match the page's default or the number is worse than
 * none.</b> A card reading 7 that opens onto 3 teaches a reviewer to stop
 * trusting the cards. So housing and jobs ask `openOnly`, marketplace asks
 * `Open`, guides asks `Flagged` and notices asks `Submitted` — exactly what
 * each page passes when nobody has touched its filters.
 * </p>
 */
const COUNTERS: Record<string, () => Promise<QueueCount>> = {
  // `pageSize: 1` because only the total is wanted; the items are thrown away.
  '/admin/verifications': async () => fromTotal(await verificationQueue({ pageSize: 1 })),
  '/admin/appeals': async () => fromTotal(await appealQueue({ page: 1 })),
  '/admin/creator-applications': async () =>
    fromList(await creatorApplications(), CREATOR_QUEUE_LIMIT),
  '/admin/triage': async () => fromTotal(await triageQueue({})),
  // A list, not a page — see the note on `CursorPage` in `moderation`.
  '/admin/reports': async () => fromList(await moderationQueue({ limit: 25 }), 25),
  '/admin/communities': async () => fromList(await pendingCommunities(PENDING_LIMIT), PENDING_LIMIT),
  '/admin/housing': async () => fromList(await housingReports({ openOnly: true }), 50),
  '/admin/marketplace': async () => fromPage(await marketplaceReports('Open'), 25),
  '/admin/guides': async () => fromPage(await guideQueue('Flagged'), 25),
  '/admin/jobs': async () => fromList(await jobReports({ openOnly: true }), 50),
  '/admin/events': async () => fromPage(await communityLifeReports(), 25),
  '/admin/notices': async () => fromPage(await noticeQueue('Submitted'), 25),
  '/admin/media': async () => fromList(await quarantine(), 50),
  '/admin/refunds': async () => fromList(await pendingRefunds(), 50),
  '/admin/advertising': async () => fromList(await campaignQueue(), 25),
  // The page's default: what is waiting for a second member of staff.
  '/admin/account-actions': async () =>
    fromList(await accountActions({ status: 'Pending', limit: 100 }), 100),
};

/**
 * Insights and neighbourhoods, which share one request.
 *
 * The neighbourhood dashboard already counts both — exactly, rather than as the
 * length of a capped page — so asking it once beats asking two list routes and
 * getting two floors.
 */
async function fromNeighbourhoodDashboard(): Promise<Record<string, QueueCount>> {
  const result = await neighbourhoodDashboard();

  if (!result.ok || !result.data) {
    return { '/admin/insights': UNKNOWN, '/admin/neighbourhoods': UNKNOWN };
  }

  return {
    '/admin/insights': { kind: 'exact', waiting: result.data.pendingInsights },
    '/admin/neighbourhoods': { kind: 'exact', waiting: result.data.needingReview },
  };
}

/**
 * What is waiting, for the queues this session can work.
 *
 * <p>
 * Driven by the sections the nav already resolved, so the counts cannot
 * disagree with the cards about what exists: an account that cannot see a queue
 * does not fetch it, and a card without a counter simply has no number.
 * </p>
 * <p>
 * In parallel, and each failure caught on its own. One unreachable queue costs
 * that queue its number and nothing else — the front page of a console is the
 * last thing that should go down because a moderation route is having a bad
 * afternoon.
 * </p>
 */
export async function queueCounts(
  sections: readonly NavSection[]
): Promise<Record<string, QueueCount>> {
  const visible = new Set(sections.flatMap((section) => section.items.map((item) => item.href)));

  const counted = Object.keys(COUNTERS).filter((href) => visible.has(href));

  const [individual, shared] = await Promise.all([
    Promise.all(
      counted.map(async (href) => {
        try {
          return [href, await COUNTERS[href]()] as const;
        } catch {
          return [href, UNKNOWN] as const;
        }
      })
    ),
    visible.has('/admin/insights') || visible.has('/admin/neighbourhoods')
      ? fromNeighbourhoodDashboard().catch(() => ({}) as Record<string, QueueCount>)
      : Promise.resolve({} as Record<string, QueueCount>),
  ]);

  const counts: Record<string, QueueCount> = Object.fromEntries(individual);

  for (const [href, count] of Object.entries(shared)) {
    if (visible.has(href)) counts[href] = count;
  }

  return counts;
}
