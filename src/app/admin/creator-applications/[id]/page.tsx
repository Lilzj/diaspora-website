import Link from 'next/link';

import { CreatorDecisionForm } from '@/components/admin/CreatorDecisionForm';
import { Card, Chip, Empty, Failure, PageHeader, When } from '@/components/admin/Shell';
import { CREATOR_QUEUE_LIMIT, creatorApplications } from '@/lib/admin/creator-applications';
import { waitingState } from '@/lib/admin/creator-decisions';
import { requirePermission } from '@/lib/admin/guard';
import { holds } from '@/lib/admin/permissions';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Creator application' };

/**
 * One creator's application, with everything the decision is made on, and the
 * decision.
 *
 * <p>
 * The platform has no route for a single application, so this reads the list and
 * takes the one it needs. An application that is no longer on it has been decided or
 * sent back, and says so.
 * </p>
 */
export default async function CreatorApplicationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ state?: string; done?: string }>;
}) {
  const { id } = await params;
  const { state, done } = await searchParams;
  const { session, permitted } = await requirePermission(
    'reviewCreatorApplications',
    `/admin/creator-applications/${id}`
  );

  if (!permitted) {
    return (
      <>
        <PageHeader title="Creator application" />
        <Failure status={403} message="Your account does not hold creator:verification:review." />
      </>
    );
  }

  // As the list was narrowed, so that what could be chosen there is found here.
  const filter = waitingState(state)?.value;
  const result = await creatorApplications(filter);

  const backToList = (
    <Link
      href={`/admin/creator-applications${filter ? `?state=${filter}` : ''}`}
      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
    >
      Back to the list
    </Link>
  );

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Creator application">{backToList}</PageHeader>
        <Failure message={result.message} status={result.status} />
      </>
    );
  }

  const application = result.data.find((entry) => entry.applicationId === id);

  if (!application) {
    return (
      <>
        <PageHeader title="Creator application">{backToList}</PageHeader>
        <Empty
          title="This application is not on the list"
          detail={`It may have been decided, or sent back to the creator with a question. The list holds the ${CREATOR_QUEUE_LIMIT} that have waited longest.`}
        />
      </>
    );
  }

  const { creator, requirements, evidence, informationRequests } = application;
  const met = requirements.filter((requirement) => requirement.isMet).length;
  const appeal = application.state === 'AppealPending';

  return (
    <>
      <PageHeader
        title={`Creator application: ${creator.displayName}`}
        lead={
          appeal
            ? 'This creator was refused and appeals against it.'
            : 'This creator asks to be verified.'
        }
      >
        {backToList}
      </PageHeader>

      {done === 'review' ? (
        <p
          role="status"
          className="mb-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-700"
        >
          It is under review now, and can be approved or refused. It is not kept for you: another
          reviewer can still decide it.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="min-w-0 space-y-6">
          {appeal ? (
            <Section title="The appeal">
              <Words
                label="Why the application was refused"
                text={application.refusalReason}
                none="No reason was recorded."
              />
              <Words
                label="What the creator says against it"
                text={application.appealReason}
                none="They gave no reason."
              />
            </Section>
          ) : null}

          <Section title="The creator">
            <dl className="divide-y divide-stone-100">
              {[
                [
                  'Name',
                  <span key="n" className="block">
                    <span className="block font-semibold">{creator.displayName}</span>
                    {creator.handle ? (
                      <span className="block text-stone-500">{creator.handle}</span>
                    ) : null}
                    {holds(session.permissions, 'readAnyUser') ? (
                      <Link
                        href={`/admin/members?term=${encodeURIComponent(creator.userId)}`}
                        className="font-bold text-amber-700 underline-offset-2 hover:underline"
                      >
                        Open their account
                      </Link>
                    ) : (
                      <code className="text-[11px] text-stone-500">{creator.userId}</code>
                    )}
                  </span>,
                ],
                [
                  'Standing',
                  <Chip
                    key="s"
                    tone={
                      creator.status === 'Restricted' || creator.status === 'Suspended'
                        ? 'bad'
                        : 'neutral'
                    }
                  >
                    {humanise(creator.status)}
                  </Chip>,
                ],
                ['Country', creator.countryCode ?? '—'],
                ['Creator since', <When key="j" iso={creator.joinedAt} />],
                // The keys of the guide categories they chose, such as `visa-advisories`.
                ['Writes about', creator.categories.join(', ').replaceAll('-', ' ') || '—'],
                ['Expertise', creator.expertise.join(', ') || '—'],
                ['In their words', creator.bio ?? '—'],
              ].map(([label, value]) => (
                <Row key={String(label)} label={String(label)}>
                  {value}
                </Row>
              ))}
            </dl>
          </Section>

          <Section title={`Requirements (${met} of ${requirements.length} met)`}>
            <ul className="divide-y divide-stone-100">
              {requirements.map((requirement) => (
                <li
                  key={requirement.key}
                  className="flex items-center justify-between gap-4 px-5 py-2.5 text-sm"
                >
                  <span>
                    <span className="font-semibold text-stone-800">{requirement.label}</span>
                    {typeof requirement.current === 'number' &&
                    typeof requirement.target === 'number' ? (
                      <span className="block text-xs text-stone-500">
                        {requirement.current.toLocaleString('en-GB')} now,{' '}
                        {requirement.target.toLocaleString('en-GB')} needed
                      </span>
                    ) : null}
                  </span>
                  <Chip tone={requirement.isMet ? 'good' : 'bad'}>
                    {requirement.isMet ? 'Met' : 'Not met'}
                  </Chip>
                </li>
              ))}
            </ul>
            {met < requirements.length ? (
              <p className="border-t border-amber-200 bg-amber-50 px-5 py-3 text-sm text-amber-800">
                All of them were met when the creator applied, so something has changed since. The
                platform does not check them again when you approve.
              </p>
            ) : null}
          </Section>

          <Section title="What the creator sent">
            <dl className="divide-y divide-stone-100">
              <Row label="State">
                <Chip tone={appeal ? 'warn' : 'info'}>
                  {waitingState(application.state)?.label ?? application.state}
                </Chip>
              </Row>
              <Row label="Sent">
                <When iso={application.submittedAt} />
              </Row>
              {application.state === 'UnderReview' ? (
                <Row label="Taken up">
                  <When iso={application.reviewStartedAt} />
                </Row>
              ) : null}
              {appeal ? (
                <Row label="Appealed">
                  <When iso={application.waitingSince} />
                </Row>
              ) : null}
              <Row label="Note">{application.note ?? 'They wrote none.'}</Row>
              <Row label="Evidence">
                {evidence.length === 0 ? (
                  'They sent none.'
                ) : (
                  <>
                    <ul>
                      {evidence.map((item) => (
                        <li key={item.evidenceId}>
                          <span className="font-semibold">{item.label}</span>, added{' '}
                          <When iso={item.uploadedAt} />
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1 text-xs text-stone-500">
                      Only the label reaches the platform. There is no file to open.
                    </p>
                  </>
                )}
              </Row>
            </dl>
          </Section>

          {informationRequests.length > 0 ? (
            <Section title="What a reviewer asked for before">
              <ul className="divide-y divide-stone-100">
                {informationRequests.map((request) => (
                  <li key={request.text} className="px-5 py-3 text-sm">
                    <p className="whitespace-pre-line text-stone-800 wrap-anywhere">
                      {request.text}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Asked <When iso={request.requestedAt} />
                    </p>
                  </li>
                ))}
              </ul>
              {application.respondByAt ? (
                <p className="border-t border-stone-100 px-5 py-3 text-sm text-stone-600">
                  To be answered by {day(application.respondByAt)}.
                </p>
              ) : null}
            </Section>
          ) : null}
        </div>

        <div className="min-w-0">
          <Section title={application.canDecide ? 'Your decision' : 'Not yours to decide'}>
            {application.canDecide ? (
              // Keyed, so that taking it up starts the form again with what can be done next.
              <CreatorDecisionForm
                key={application.state}
                applicationId={application.applicationId}
                state={application.state}
                earliest={tomorrow()}
                filter={filter}
              />
            ) : (
              <p className="px-5 py-4 text-sm leading-relaxed text-stone-700">
                {application.cannotDecideReason}
              </p>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <div className="border-b border-stone-100 px-5 py-3">
        <h2 className="text-sm font-bold text-stone-900">{title}</h2>
      </div>
      {children}
    </Card>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4 px-5 py-2.5 text-sm">
      <dt className="w-32 shrink-0 font-semibold text-stone-500">{label}</dt>
      <dd className="min-w-0 whitespace-pre-line text-stone-800 wrap-anywhere">{children}</dd>
    </div>
  );
}

/** Something a person wrote, in full, or that they wrote nothing. */
function Words({ label, text, none }: { label: string; text: string | null; none: string }) {
  return (
    <div className="border-b border-stone-100 px-5 py-3.5 text-sm last:border-b-0">
      <h3 className="font-semibold text-stone-500">{label}</h3>
      <p className="mt-1 whitespace-pre-line leading-relaxed text-stone-800 wrap-anywhere">
        {text ?? none}
      </p>
    </div>
  );
}

/** `PendingVerification` → `Pending verification`. The platform sends enum names. */
function humanise(value: string): string {
  const spaced = value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** The day itself, because `When` calls every day that lies ahead today. */
function day(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' });
}

/** Tomorrow in UTC, as a date field writes it. */
function tomorrow(): string {
  return new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
}
