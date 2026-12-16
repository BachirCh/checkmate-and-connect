'use client';

import { useActionState, useState } from 'react';
import { createMemberLink, removeMemberLink, searchMemberLinkUsers } from '@/app/actions/member-links';
import { fieldClass } from '@/components/forms/FormField';
import { buttonClass } from '@/components/ui/Button';

const pendingClass = 'disabled:cursor-not-allowed disabled:opacity-50';

type MemberOption = { _id: string; name: string; company?: string; slug?: string };

export function LinkMemberForm({ members }: { members: MemberOption[] }) {
  const [email, setEmail] = useState('');
  const [search, searchAction, searching] = useActionState(searchMemberLinkUsers, {});
  const [link, linkAction, linking] = useActionState(createMemberLink, {});
  const users = search.query === email.trim() ? search.users : undefined;

  return (
    <section aria-labelledby="new-link" className="space-y-4 rounded-card border border-line bg-surface p-4">
      <h2 id="new-link" className="text-xl font-semibold">Create a link</h2>
      {members.length === 0 ? (
        <p className="text-secondary">No published, approved members are available.</p>
      ) : (
        <>
          <form action={searchAction} className="space-y-2">
            <label htmlFor="account-email" className="block text-sm font-medium">Supabase account email</label>
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]">
              <input
                id="account-email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                minLength={3}
                maxLength={254}
                required
                placeholder="Enter at least 3 characters"
                className={fieldClass}
              />
              <button disabled={searching || linking} className={buttonClass('secondary', pendingClass)}>
                {searching ? 'Searching…' : 'Search'}
              </button>
            </div>
          </form>
          {search.error && <p role="alert" className="text-negative">{search.error}</p>}
          {users?.length === 0 && <p role="status">No matching Supabase accounts.</p>}
          {!!users?.length && (
            <form key={search.query} action={linkAction} className="space-y-4">
              <fieldset disabled={searching || linking} className="space-y-2">
                <legend className="mb-2 text-sm font-medium">Choose a Supabase account</legend>
                {users.map((user) => (
                  <label key={user.user_id} className="flex items-center gap-2 break-all">
                    <input type="radio" className="accent-lime" name="user" value={user.user_id} required />
                    {user.email}
                  </label>
                ))}
                {users.length === 20 && <p className="text-sm text-secondary">Showing up to 20 results. Refine your search if needed.</p>}
                <label htmlFor="sanity-member" className="block pt-2 text-sm font-medium">Sanity member</label>
                <select id="sanity-member" name="member" defaultValue="" required className={fieldClass}>
                  <option value="" disabled>Choose an approved member</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}{member.company ? ` — ${member.company}` : ''} ({member.slug ?? member._id})
                    </option>
                  ))}
                </select>
              </fieldset>
              <button disabled={searching || linking} className={buttonClass('primary', pendingClass)}>
                {linking ? 'Linking…' : 'Link member'}
              </button>
            </form>
          )}
          {link.error && <p role="alert" className="text-negative">{link.error}</p>}
          {link.message && <p role="status" className="text-positive">{link.message}</p>}
        </>
      )}
    </section>
  );
}

export function RemoveMemberLinkForm({ user, member }: { user: string; member: string }) {
  const [state, action, pending] = useActionState(removeMemberLink, {});

  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm('Unlink this account? It will lose access to publish products for this member.')) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="user" value={user} />
      <input type="hidden" name="member" value={member} />
      <button disabled={pending} className={buttonClass('secondary', pendingClass)}>{pending ? 'Unlinking…' : 'Unlink'}</button>
      {state.error && <p role="alert" className="mt-2 text-sm text-negative">{state.error}</p>}
      {state.message && <p role="status" className="mt-2 text-sm text-positive">{state.message}</p>}
    </form>
  );
}
