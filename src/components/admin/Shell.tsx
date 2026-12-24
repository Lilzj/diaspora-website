/**
 * The small set of shapes every console page is built from.
 *
 * <p>
 * A console is scanned and operated rather than read, so these lean on density
 * and on state being visible at a glance: a queue's age and a member's standing
 * are encoded as a chip, not left as a date to work out.
 * </p>
 */

export function PageHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900">
          {title}
        </h1>
        {lead ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600">{lead}</p>
        ) : null}
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </div>
  );
}

type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'info';

const TONES: Record<Tone, string> = {
  neutral: 'bg-stone-100 text-stone-700 border-stone-200',
  good: 'bg-teal-50 text-teal-700 border-teal-200',
  warn: 'bg-amber-50 text-amber-800 border-amber-200',
  bad: 'bg-coral-50 text-coral-700 border-coral-300',
  info: 'bg-white text-stone-600 border-stone-200',
};

export function Chip({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/**
 * What a page says when there is nothing to do.
 *
 * <p>
 * An empty queue is good news and should read as good news — not as a page that
 * failed to load, which is what a blank panel looks like.
 * </p>
 */
export function Empty({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
      <p className="text-sm font-bold text-stone-800">{title}</p>
      {detail ? <p className="mt-1 text-sm text-stone-500">{detail}</p> : null}
    </div>
  );
}

/**
 * What a page says when the platform refused or did not answer.
 *
 * <p>
 * Distinct from <see cref="Empty" /> on purpose: "nothing here" and "we could not
 * find out" are different facts, and a console that renders them the same way
 * teaches its staff to mistrust both.
 * </p>
 */
export function Failure({ message, status }: { message: string; status?: number }) {
  return (
    <div className="rounded-2xl border border-coral-300 bg-coral-50 px-6 py-5">
      <p className="text-sm font-bold text-coral-700">Could not load this</p>
      <p className="mt-1 text-sm text-coral-700">{message}</p>
      {status === 403 ? (
        <p className="mt-2 text-xs text-coral-700">
          The platform is the authority on permissions; the console only hides what it knows
          you cannot use.
        </p>
      ) : null}
    </div>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">{children}</div>
  );
}

/** A table that scrolls sideways rather than squashing, on a narrow screen. */
export function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[46rem] border-collapse text-left text-sm">{children}</table>
    </div>
  );
}

export function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="border-b border-stone-200 bg-stone-50 px-4 py-2.5 text-[11px] font-black uppercase tracking-wider text-stone-500">
      {children}
    </th>
  );
}

export function Td({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td className={`border-b border-stone-100 px-4 py-3 align-middle text-stone-700 ${className}`}>
      {children}
    </td>
  );
}

const DAY = 86_400_000;

/** The midnight that began the day, where this console runs. */
const dayOf = (at: Date) => new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime();

/**
 * A date a person can read, with the exact value on hover for when it matters.
 *
 * <p>
 * One that lies ahead is counted in calendar days: "tomorrow" is the next day, not the next 24 hours.
 * <code>byDate</code> names the day instead of counting to it, for after "until" or "from", where
 * "in 3 days" does not read.
 * </p>
 */
export function When({ iso, byDate = false }: { iso: string | null | undefined; byDate?: boolean }) {
  if (!iso) return <span className="text-stone-400">—</span>;

  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return <span className="text-stone-400">—</span>;

  // Rounded, because a day on which the clocks change has 23 or 25 hours.
  const ahead = Math.round((dayOf(at) - dayOf(new Date())) / DAY);
  const days = Math.floor((Date.now() - at.getTime()) / DAY);
  const date = at.toLocaleDateString('en-GB');
  const label =
    ahead === 1 ? 'tomorrow'
    : ahead > 1 ? (ahead < 30 && !byDate ? `in ${ahead} days` : date)
    : days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 30 ? `${days} days ago` : date;

  return (
    <time dateTime={iso} title={at.toLocaleString('en-GB')} className="tabular-nums">
      {label}
    </time>
  );
}
