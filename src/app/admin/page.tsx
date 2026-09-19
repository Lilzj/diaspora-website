import Link from 'next/link';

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
 */
export default async function ConsoleHome() {
  const session = await requireStaff('/admin');
  const sections = navFor(session.permissions);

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
                  <span className="block text-base font-bold text-stone-900 group-hover:text-amber-700">
                    {item.label}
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
