import 'server-only';
import { createClient } from '@/lib/supabase/server';

// Anyone who has verified their email may submit a product. Listings stay
// pending in Sanity until an organizer approves them.
export async function getProductAccess() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (!user) {
    return { status: error && error.name !== 'AuthSessionMissingError' && error.status !== 401
      ? 'unavailable' as const : 'signed-out' as const };
  }
  return { status: 'signed-in' as const, userId: user.id };
}
