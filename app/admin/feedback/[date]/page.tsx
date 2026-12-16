import Link from 'next/link';
import { notFound } from 'next/navigation';
import { verifySession } from '@/lib/auth/dal';
import { client } from '@/lib/sanity/client';
import { formatEventDate, parseEventSlug, toEventSlug } from '@/lib/event-date';
import CopyLink from '../CopyLink';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ date: string }> };

type Response = {
  _id: string;
  fullName?: string;
  liked: string;
  improve: string;
  submittedAt?: string;
};

export default async function FeedbackSessionPage({ params }: Props) {
  await verifySession();

  const { date } = await params;
  const isoDate = parseEventSlug(date);
  if (!isoDate) notFound();

  const responses = await client.fetch<Response[]>(
    `*[_type == "eventFeedback" && eventDate == $eventDate]
       | order(submittedAt desc)
       { _id, fullName, liked, improve, submittedAt }`,
    { eventDate: isoDate }
  );

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/feedback"
          className="text-ui font-medium text-lime underline-offset-4 hover:underline"
        >
          ← All sessions
        </Link>
        <h1 className="mb-2 mt-3 text-stat font-bold sm:text-h2">
          {formatEventDate(isoDate)}
        </h1>
        <p className="text-secondary">
          {responses.length}{' '}
          {responses.length === 1 ? 'response' : 'responses'}
        </p>
      </div>

      <div className="rounded-card border border-line bg-surface p-6">
        <h2 className="mb-4 text-sm font-medium text-secondary">
          Form link for this session
        </h2>
        <CopyLink path={`/feedback/${toEventSlug(isoDate)}`} />
      </div>

      {responses.length === 0 ? (
        <div className="rounded-card border border-line bg-surface p-8 text-center">
          <p className="text-secondary">Nothing submitted for this date yet.</p>
        </div>
      ) : (
        <ul className="space-y-4">
          {responses.map((response) => (
            <li
              key={response._id}
              className="rounded-card border border-line bg-surface p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">{response.fullName || 'Anonymous'}</h3>
                {response.submittedAt ? (
                  <time
                    dateTime={response.submittedAt}
                    className="text-xs text-muted"
                  >
                    {new Intl.DateTimeFormat('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                      day: 'numeric',
                      month: 'short',
                      timeZone: 'Africa/Casablanca',
                    }).format(new Date(response.submittedAt))}
                  </time>
                ) : null}
              </div>

              {/* Keep and change side by side: the point of reading these is
                  the contrast, not either column on its own. */}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-input border border-line bg-raised p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-positive">
                    ✓ Worked
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-secondary">
                    {response.liked}
                  </p>
                </div>
                <div className="rounded-input border border-line bg-raised p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-negative">
                    ✕ To improve
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-secondary">
                    {response.improve}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
