import 'server-only';
import { client } from '@/lib/sanity/client';
import { createClient } from '@/lib/supabase/server';

export async function getProductAccess() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (!user) {
    return { status: error && error.name !== 'AuthSessionMissingError' && error.status !== 401
      ? 'unavailable' as const : 'signed-out' as const };
  }

  const { data: memberId, error: linkError } = await supabase.rpc('my_product_member_id');
  if (linkError) return { status: 'unavailable' as const };
  if (typeof memberId !== 'string' || !memberId) return { status: 'unlinked' as const };

  const approved = await client.fetch<boolean>(
    'defined(*[_type == "member" && _id == $id && status == "approved"][0]._id)',
    { id: memberId },
    { perspective: 'published', cache: 'no-store' },
  );
  if (!approved) return { status: 'unapproved' as const };
  return { status: 'approved' as const, memberId, userId: user.id };
}
