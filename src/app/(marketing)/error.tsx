'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/**
 * The runtime error boundary.
 *
 * A visitor sees a branded page and a way out — never a stack trace, never a raw
 * message. The digest is shown because it is the one thing that makes a support
 * conversation possible, and it identifies the error rather than describing it.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Server-side logging is where this belongs; the console keeps it visible
    // during development without leaking anything to the page.
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-ink-950 px-5 py-32 text-ink-50 sm:px-8">
      <div className="mx-auto w-full max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-300">
          Something went wrong
        </p>
        <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
          That did not load properly.
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-300">
          Our fault, not yours. Try again, and if it keeps happening the rest of the site
          is still here.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center rounded-full bg-amber-500 px-7 py-4 text-base font-bold text-ink-900 transition-colors hover:bg-amber-400"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-full border border-white/25 px-7 py-4 text-base font-bold text-white transition-colors hover:border-white/60 hover:bg-white/10"
          >
            Back to Diaspora
          </Link>
        </div>

        {error.digest ? (
          <p className="mt-10 text-sm text-ink-500">Reference: {error.digest}</p>
        ) : null}
      </div>
    </div>
  );
}
