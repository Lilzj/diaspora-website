import Link from 'next/link';

import { queueCounts, type QueueCount } from '@/lib/admin/counts';
import { requireStaff } from '@/lib/admin/guard';
import { navFor } from '@/lib/admin/nav';

export const dynamic = 'force-dynamic';

/**
 * What this staff member can work.
 *
 * <p>
 * Deliberately not a metrics dashboard. A console's front page earns its place by
 * being a way in; numbers that nobody acts on are decoration, and the numbers
 * worth acting on live on the queue that owns them.
 * </p>
 * <p>
 * <b>With one exception, which is the point rather than a breach of it.</b> How
 * many are waiting in a queue is the number a reviewer acts on immediately: it
 * decides which card they open, and that is the only question this page exists
 * to answer. Every other number stays on the queue that owns it.
 * </p>
 * <p>
 * Reference entries — country pages, directories, issuing authorities — have no
 * count and are not asked for one. Nothing waits in them; a number there would
 * be exactly the decoration this page refuses.
 * </p>
 */
export default async function ConsoleHome() {
  const session = await requireStaff('/admin');
  const sections = navFor(session.permissions, session.role);
  const counts = await queueCounts(sections);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900">
        {session.name ? `Hello, ${session.name.split(' ')[0]}` : 'Staff console'}
      </h1>
      <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600">
        You are signed in as {session.role || 'staff'}. These are the parts of the platform
        your account can work — anything you cannot is not shown rather than shown and refused.
      </p>

      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-[11px] font-black uppercase tracking-[0.18em] text-stone-500">
              {section.title}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-amber-300 hover:shadow-sm"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="block text-base font-bold text-stone-900 group-hover:text-amber-700">
                      {item.label}
                    </span>
                    <Waiting count={counts[item.href]} />
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-stone-600">
                    {item.blurb}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

/**
 * How many are waiting, in the three states a count can honestly be in.
 *
 * <p>
 * An empty queue says so in words rather than showing a nought: "Clear" is a
 * fact a reviewer can act on — skip it — where a grey 0 in a row of numbers
 * reads as a figure that failed to arrive.
 * </p>
 * <p>
 * <b>And a count that could not be fetched renders nothing at all.</b> Never a
 * nought. A queue the console could not reach looks exactly like a queue with
 * nothing in it, and the difference is what the card is for.
 * </p>
 */
function Waiting({ count }: { count: QueueCount | undefined }) {
  if (!count || count.kind === 'unknown') return null;

  if (count.kind === 'exact' && count.waiting === 0) {
    return (
      <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-stone-500">
        Clear
      </span>
    );
  }

  return (
    <span
      className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-black tabular-nums text-amber-900"
      title={
        count.kind === 'atLeast'
          ? 'At least this many — this queue does not report a total.'
          : undefined
      }
    >
      {count.waiting}
      {count.kind === 'atLeast' ? '+' : ''}
    </span>
  );
}
