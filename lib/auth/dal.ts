import 'server-only';

import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

// Type for authenticated admin session
export type AdminSession = {
  isAuth: true;
  userId: string;
  email: string;
  role: string;
};

/** Verify admin credentials once per request, without redirecting the login page. */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const supabase = await createClient();

  // Validate session with Supabase auth server (NOT just local JWT)
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) return null;

  // Get the session to access JWT token
  const { data: sessionData } = await supabase.auth.getSession();

  if (!sessionData.session?.access_token) return null;

  // Decode JWT to get custom claims (role is injected by custom_access_token_hook)
  const token = sessionData.session.access_token;
  const base64Payload = token.split('.')[1];
  const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString());
  const role = payload.role;

  if (role !== 'admin') return null;

  // Return authenticated admin session
  return {
    isAuth: true,
    userId: user.id,
    email: user.email!,
    role,
  };
});

/** Require a verified admin session for a protected page or action. */
export async function verifySession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return session;
}
