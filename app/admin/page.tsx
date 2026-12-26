import Link from 'next/link';
import { getPendingReviewCounts } from '@/lib/admin/pending';
import { verifySession } from '@/lib/auth/dal';
import { client } from '@/lib/sanity/client';

export default async function AdminDashboard() {
  const session = await verifySession();

  const [pendingCounts, approvedMemberCount, contentStats, pendingMembers] = await Promise.all([
    getPendingReviewCounts(),
    client.fetch<number>(`count(*[_type == "member" && status == "approved"])`),
    Promise.all([
      client.fetch<number>(`count(*[_type == "logo"])`),
      client.fetch<number>(`count(*[_type == "pastEvent"])`),
      client.fetch<number>(`count(*[_type == "testimonial"])`),
      client.fetch<number>(`count(*[_type == "upcomingPost"])`),
    ]),
    client.fetch<{ _id: string; name: string; jobTitle: string; _createdAt: string }[]>(
      `*[_type == "member" && status == "pending"] | order(_createdAt desc) [0...4] { _id, name, jobTitle, _createdAt }`
    ),
  ]);

  const [logoCount, pastEventCount, testimonialCount, upcomingPostCount] = contentStats;

  const reviewCards = [
    { label: 'Pending Members', count: pendingCounts.members, description: 'Awaiting approval', href: '/admin/members?status=pending' },
    { label: 'Total Members', count: approvedMemberCount, description: 'All approved members', href: '/admin/members?status=approved' },
    { label: 'Pending Products', count: pendingCounts.products, description: 'Awaiting approval', href: '/admin/products?status=pending' },
  ];
  const contentCards = [
    { label: 'Partner logos', count: logoCount },
    { label: 'Past event photos', count: pastEventCount },
    { label: 'Testimonials', count: testimonialCount },
    { label: 'Upcoming posts', count: upcomingPostCount },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome message */}
      <div>
        <h1 className="text-stat font-bold sm:text-h2 mb-2">Dashboard</h1>
        <p className="text-secondary">Welcome, {session.email}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviewCards.map(({ label, count, description, href }) => (
          <Link
            key={href}
            href={href}
            className="rounded-card border border-line bg-surface p-6 transition-colors hover:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
          >
            <h2 className="mb-3 text-base font-semibold text-secondary">{label}</h2>
            <p className="font-display text-3xl font-bold tabular-nums">{count}</p>
            <p className="mt-2 text-sm text-muted">{description}</p>
          </Link>
        ))}
      </div>

      {/* Pending Members Preview */}
      {pendingMembers.length > 0 && (
        <div className="bg-surface border border-line rounded-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Pending Review</h2>
            <Link
              href="/admin/members?status=pending"
              className="text-ui font-medium text-lime underline-offset-4 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-ui">
              <thead>
                <tr className="border-b border-line">
                  <th className="text-left py-2 text-secondary font-medium">Name</th>
                  <th className="text-left py-2 text-secondary font-medium">Role</th>
                  <th className="text-left py-2 text-secondary font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {pendingMembers.map((member) => (
                  <tr key={member._id} className="border-b border-line/50 last:border-0">
                    <td className="py-3 text-ink">{member.name}</td>
                    <td className="py-3 text-secondary">{member.jobTitle}</td>
                    <td className="py-3 text-muted">
                      {new Date(member._createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Site content — managed in Sanity Studio */}
      <section>
        <h2 className="mb-4 text-2xl font-bold">Site content</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {contentCards.map((card) => (
            <div
              key={card.label}
              className="bg-surface p-6 rounded-card border border-line"
            >
              <p className="mb-3 text-base font-semibold text-secondary">{card.label}</p>
              <p className="font-display text-3xl font-bold tabular-nums">{card.count}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
