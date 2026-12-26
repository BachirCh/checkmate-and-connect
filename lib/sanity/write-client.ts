import 'server-only';

import { createClient } from '@sanity/client';
import { apiVersion } from './api-version.mjs';

export const writeClient = createClient({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET!,
  apiVersion,
  useCdn: false, // CRITICAL: writes must not use CDN
  token: process.env.SANITY_AUTH_TOKEN!, // server-only; keep out of the Next.js env allowlist
});
