'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { verifySession } from '@/lib/auth/dal';
import { getApprovedMemberId } from '@/lib/sanity/member-links';
import { createMemberLinkClient } from '@/lib/supabase/member-links';

type SearchState = {
  error?: string;
  query?: string;
  users?: { user_id: string; email: string }[];
};
type MutationState = { error?: string; message?: string };

const linkInput = z.object({
  user: z.uuid(),
  member: z.string().regex(/^[A-Za-z0-9_.-]{1,128}$/),
});
const path = '/admin/members/links';

export async function searchMemberLinkUsers(
  _state: SearchState,
  form: FormData,
): Promise<SearchState> {
  const admin = await verifySession();
  const query = z.string().trim().min(3).max(254).safeParse(form.get('email'));
  if (!query.success) return { error: 'Enter 3 to 254 characters of an email address.' };

  try {
    const { data, error } = await createMemberLinkClient().rpc('admin_search_member_link_users', {
      p_actor_id: admin.userId,
      p_email: query.data,
    });
    if (error) throw error;
    return { query: query.data, users: data };
  } catch {
    return { error: 'Could not search Supabase accounts. Check the member-link configuration.' };
  }
}

function parseLink(form: FormData) {
  return linkInput.safeParse({ user: form.get('user'), member: form.get('member') });
}

export async function createMemberLink(
  _state: MutationState,
  form: FormData,
): Promise<MutationState> {
  const admin = await verifySession();
  const input = parseLink(form);
  if (!input.success) return { error: 'Choose a Supabase account and a Sanity member.' };

  try {
    const { user, member } = input.data;
    const client = createMemberLinkClient();
    if (!(await getApprovedMemberId(member))) {
      return { error: 'Only published, approved members can be linked.' };
    }
    const { error } = await client.rpc('admin_create_member_link', {
      p_actor_id: admin.userId,
      p_user_id: user,
      p_member_id: member,
    });
    if (error?.code === '23505') {
      return { error: 'The account or member is already linked. Remove the existing link first.' };
    }
    if (error?.code === '23503') return { error: 'That Supabase account no longer exists.' };
    if (error) throw error;
  } catch {
    return { error: 'Could not create the member link.' };
  }

  revalidatePath(path);
  return { message: 'Member linked.' };
}

export async function removeMemberLink(
  _state: MutationState,
  form: FormData,
): Promise<MutationState> {
  const admin = await verifySession();
  const input = parseLink(form);
  if (!input.success) return { error: 'Invalid member link.' };

  try {
    const { data, error } = await createMemberLinkClient().rpc('admin_remove_member_link', {
      p_actor_id: admin.userId,
      p_user_id: input.data.user,
      p_member_id: input.data.member,
    });
    if (error) throw error;
    if (!data) {
      revalidatePath(path);
      return { error: 'That link no longer exists.' };
    }
  } catch {
    return { error: 'Could not remove the member link.' };
  }

  revalidatePath(path);
  return { message: 'Member link removed.' };
}
