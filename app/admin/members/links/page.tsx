import Link from 'next/link';
import { verifySession } from '@/lib/auth/dal';
import { getApprovedMembers, getLinkedMemberNames } from '@/lib/sanity/member-links';
import { createMemberLinkClient } from '@/lib/supabase/member-links';
import { LinkMemberForm, RemoveMemberLinkForm } from './forms';

type MemberLink = { user_id: string; email: string | null; sanity_member_id: string };
const pageSize = 25;
const path = '/admin/members/links';

export default async function MemberLinksPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const admin = await verifySession();
  const requestedPage = Number((await searchParams).page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 85_899_345
    ? requestedPage
    : 1;

  const links = await loadLinks(admin.userId, (page - 1) * pageSize);

  return (
    <div className="space-y-8">
      <header>
        <Link href="/admin/members" className="text-ui font-medium text-lime underline-offset-4 hover:underline">← Members</Link>
        <h1 className="mt-2 text-stat font-bold sm:text-h2">Member Links</h1>
        <p className="mt-2 text-secondary">
          Link one Supabase account to one published, approved Sanity member to enable product publishing.
        </p>
      </header>

      {!links ? (
        <p role="alert" className="text-negative">
          Could not load member links. Check that the admin member-link migration and server credential are configured.
        </p>
      ) : (
        <>
          <LinkMemberForm members={links.members} />
          <section aria-labelledby="existing-links" className="space-y-4">
            <h2 id="existing-links" className="text-xl font-semibold">Existing links</h2>
            {links.rows.length === 0 && <p className="text-secondary">No member links on this page.</p>}
            {links.rows.length > 0 && (
              <ul className="divide-y divide-line rounded-card border border-line bg-surface">
                {links.rows.map((row) => (
                  <li key={row.user_id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div className="min-w-0 break-words">
                      <p>{row.email ?? row.user_id}</p>
                      <p className="text-sm text-secondary">
                        {links.names.get(row.sanity_member_id) ?? `Unavailable member (${row.sanity_member_id})`}
                      </p>
                    </div>
                    <RemoveMemberLinkForm user={row.user_id} member={row.sanity_member_id} />
                  </li>
                ))}
              </ul>
            )}
            {(page > 1 || links.hasNext) && (
              <nav aria-label="Member link pages" className="flex gap-4 text-sm">
                {page > 1 && <Link href={`${path}?page=${page - 1}`} className="text-lime underline underline-offset-4">Previous</Link>}
                <span>Page {page}</span>
                {links.hasNext && <Link href={`${path}?page=${page + 1}`} className="text-lime underline underline-offset-4">Next</Link>}
              </nav>
            )}
          </section>
        </>
      )}
    </div>
  );
}

async function loadLinks(actor: string, offset: number) {
  try {
    const client = createMemberLinkClient();
    const { data, error } = await client.rpc('admin_list_member_links', {
      p_actor_id: actor,
      p_offset: offset,
    });
    if (error) throw error;
    const rows = (data as MemberLink[]).slice(0, pageSize);
    const [members, linkedMembers] = await Promise.all([
      getApprovedMembers(),
      rows.length ? getLinkedMemberNames(rows.map((row) => row.sanity_member_id)) : [],
    ]);

    return {
      rows,
      hasNext: data.length > pageSize,
      members,
      names: new Map(linkedMembers.map((member) => [member._id, member.name])),
    };
  } catch {
    return null;
  }
}
