import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Use Edge middleware for Cloudflare compatibility. Only seller sessions are refreshed here.
export function middleware(request: NextRequest) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return;
  return updateSession(request);
}

export const config = { matcher: '/products/new' };
