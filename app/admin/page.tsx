import { verifySession } from '@/lib/auth/dal';
import { client } from '@/lib/sanity/client';
import Link from 'next/link';

export default async function AdminDashboard() {
  const session = await verifySession();

  const [memberStats, contentStats, pendingMembers] = await Promise.all([
    Promise.all([
      client.fetch<number>(`count(*[_type == "member" && status == "pending"])`),
      client.fetch<number>(`count(*[_type == "member" && status == "approved"])`),
      client.fetch<number>(
        `count(*[_type == "member" && dateTime(approvedAt) > dateTime(now()) - $weekInSeconds])`,
        { weekInSeconds: 7 * 24 * 60 * 60 },
      ),
    ]),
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

  const [pendingCount, approvedCount, recentCount] = memberStats;
  const [logoCount, pastEventCount, testimonialCount, upcomingPostCount] = contentStats;

  const contentCards = [
    { label: 'Partner logos', count: logoCount, icon: '🏷️' },
    { label: 'Past event photos', count: pastEventCount, icon: '📸' },
    { label: 'Testimonials', count: testimonialCount, icon: '💬' },
    { label: 'Upcoming posts', count: upcomingPostCount, icon: '🗓️' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome message */}
      <div>
        <h1 className="text-stat font-bold sm:text-h2 mb-2">Dashboard</h1>
        <p className="text-secondary">Welcome, {session.email}</p>
      </div>

      {/* Member Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link href="/admin/members?status=pending">
          <div className="bg-surface border border-line rounded-card p-6 hover:border-ink/30 transition-colors cursor-pointer">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">⏳</span>
              <h2 className="text-sm font-medium text-secondary">Pending Members</h2>
            </div>
            <p className="font-display text-stat font-bold tabular-nums">{pendingCount}</p>
            <p className="text-xs text-muted mt-2">Awaiting approval</p>
          </div>
        </Link>

        <Link href="/admin/members?status=approved">
          <div className="bg-surface border border-line rounded-card p-6 hover:border-ink/30 transition-colors cursor-pointer">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">👥</span>
              <h2 className="text-sm font-medium text-secondary">Total Members</h2>
            </div>
            <p className="font-display text-stat font-bold tabular-nums">{approvedCount}</p>
            <p className="text-xs text-muted mt-2">All approved members</p>
          </div>
        </Link>

        <div className="bg-surface border border-line rounded-card p-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">📈</span>
            <h2 className="text-sm font-medium text-secondary">Recent Activity</h2>
          </div>
          <p className="font-display text-stat font-bold tabular-nums">{recentCount}</p>
          <p className="text-xs text-muted mt-2">Last 7 days</p>
        </div>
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
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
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
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Site content</h2>
          <Link
            href="/studio"
            className="text-ui font-medium text-lime underline-offset-4 hover:underline"
          >
            Open Studio →
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {contentCards.map((card) => (
            <div
              key={card.label}
              className="bg-surface p-6 rounded-card border border-line"
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{card.icon}</span>
                <p className="text-secondary text-sm">{card.label}</p>
              </div>
              <p className="font-display text-stat font-bold tabular-nums">{card.count}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
