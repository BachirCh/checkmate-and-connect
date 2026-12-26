import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { headers } from 'next/headers';
import { rateLimit } from '@/lib/spam-protection';

const limits = { PRODUCT_UPLOAD_LIMITER: 16, PRODUCT_SUBMIT_LIMITER: 6 } as const;
type Operation = keyof typeof limits;
type RateLimitBinding = { limit(options: { key: string }): Promise<{ success: boolean }> };

function getBinding(operation: Operation) {
  try {
    const env = getCloudflareContext().env as CloudflareEnv & Partial<Record<Operation, RateLimitBinding>>;
    return env[operation];
  } catch {
    // `next dev` without the Cloudflare adapter has no Worker bindings.
    return undefined;
  }
}

export async function allowProductRequest(operation: Operation) {
  const binding = getBinding(operation);
  if (!binding) return rateLimit(operation, limits[operation], 60_000).allowed;

  // Use Cloudflare's own visitor header, not a caller-controlled forwarded list.
  const ip = (await headers()).get('cf-connecting-ip');
  const result = await binding.limit({ key: ip || 'unknown' });
  return result.success;
}
