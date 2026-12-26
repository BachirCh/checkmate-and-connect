import 'server-only';

import { createClient } from '@sanity/client';

export const writeClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID!,
  dataset: process.env.SANITY_DATASET!,
  apiVersion: process.env.SANITY_API_VERSION || '2024-01-01',
  useCdn: false, // CRITICAL: writes must not use CDN
  token: process.env.SANITY_AUTH_TOKEN!, // server-only; keep out of the Next.js env allowlist
});
