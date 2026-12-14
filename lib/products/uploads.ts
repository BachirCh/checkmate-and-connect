import 'server-only';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { MAX_PRODUCT_PHOTO_BYTES, PRODUCT_PHOTO_TYPES } from './limits';

const assetPrefix = 'checkmate/products';
const submissionSchema = z.object({ id: z.uuid(), expires: z.number().int() });
const assetSchema = z.object({
  public_id: z.string(),
  version: z.number().int().positive(),
  format: z.enum(['jpg', 'png', 'webp']),
  resource_type: z.literal('image'),
  type: z.literal('upload'),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive().max(MAX_PRODUCT_PHOTO_BYTES),
  url: z.url(),
  secure_url: z.url({ protocol: /^https$/ }),
});
type ProductAsset = z.infer<typeof assetSchema>;

function secret() {
  if (!process.env.CLOUDINARY_API_SECRET) throw new Error('Cloudinary upload secret is not configured.');
  return process.env.CLOUDINARY_API_SECRET;
}

function mac(scope: string, payload: string) {
  return createHmac('sha256', secret()).update(JSON.stringify([scope, payload])).digest();
}

function seal(scope: string, data: object) {
  const payload = Buffer.from(JSON.stringify(data)).toString('base64url');
  return `${payload}.${mac(scope, payload).toString('base64url')}`;
}

function open(scope: string, token: string): unknown {
  if (token.length > 4096 || !/^[\w-]+\.[\w-]{43}$/.test(token)) return null;
  const [payload, encodedMac] = token.split('.');
  const actual = Buffer.from(encodedMac, 'base64url');
  const expected = mac(scope, payload);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

export function newProductSubmission(userId: string) {
  return seal(`submission:${userId}`, { id: randomUUID(), expires: Date.now() + 2 * 60 * 60 * 1000 });
}

export function readProductSubmission(userId: string, token: string) {
  const parsed = submissionSchema.safeParse(open(`submission:${userId}`, token));
  return parsed.success && parsed.data.expires > Date.now() ? parsed.data.id : null;
}

export function readProductPhoto(userId: string, submissionId: string, token: string) {
  const parsed = assetSchema.safeParse(open(`photo:${userId}:${submissionId}`, token));
  return parsed.success ? parsed.data : null;
}

export async function uploadProductPhoto(userId: string, submissionId: string, file: File) {
  if (!file.size || file.size > MAX_PRODUCT_PHOTO_BYTES || !PRODUCT_PHOTO_TYPES.includes(file.type)) {
    return null;
  }
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  if (!cloud || !apiKey) throw new Error('Cloudinary upload is not configured.');

  const publicId = `${assetPrefix}/${randomUUID()}`;
  const params = {
    allowed_formats: 'jpg,png,webp',
    overwrite: 'false',
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.entries(params).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([key, value]) => `${key}=${value}`).join('&');
  const signature = createHash('sha256').update(toSign + secret()).digest('hex');
  const body = new FormData();
  for (const [key, value] of Object.entries(params)) body.set(key, value);
  body.set('signature', signature);
  body.set('api_key', apiKey);
  body.set('file', file, 'product-photo');

  // The browser never gets a Cloudinary upload signature. Cloudinary checks
  // the decoded image format; neither the filename nor browser MIME is proof.
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, {
    method: 'POST',
    body,
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Cloudinary rejected upload (${response.status}).`);
  const asset: ProductAsset = assetSchema.parse(await response.json());
  if (asset.public_id !== publicId) throw new Error('Unexpected Cloudinary asset ID.');
  return seal(`photo:${userId}:${submissionId}`, asset);
}
