import 'server-only';

import { cache } from 'react';
import { countPendingProducts } from '@/lib/products/submissions';
import { client } from '@/lib/sanity/client';

// The dashboard and its sidebar share one set of counts per request.
// Call only after checking admin access.
export const getPendingReviewCounts = cache(async () => {
  const [members, products] = await Promise.all([
    client.fetch<number>(`count(*[_type == "member" && status == "pending"])`, {}, { cache: 'no-store' }),
    countPendingProducts(),
  ]);
  return { members, products };
});
