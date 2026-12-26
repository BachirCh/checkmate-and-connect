'use server';

import { z } from 'zod';
import {
  MAX_PRODUCT_PHOTOS, PRODUCT_ALT_LIMIT, PRODUCT_DESCRIPTION_LIMIT,
  PRODUCT_TITLE_LIMIT, PRODUCT_WEBSITE_LIMIT,
} from '@/lib/products/limits';
import { allowProductRequest } from '@/lib/products/rate-limit';
import { saveProductSubmission, type ProductListing } from '@/lib/products/submissions';
import { readProductPhoto, readProductSubmission, uploadProductPhoto } from '@/lib/products/uploads';
import { checkHoneypot } from '@/lib/spam-protection';

const signedToken = z.string().max(4096);
const listingSchema = z.object({
  submission: signedToken,
  title: z.string().trim().min(1).max(PRODUCT_TITLE_LIMIT),
  sellerName: z.string().trim().min(1).max(PRODUCT_TITLE_LIMIT),
  description: z.string().trim().min(1).max(PRODUCT_DESCRIPTION_LIMIT),
  website: z.string().trim().max(PRODUCT_WEBSITE_LIMIT)
    .pipe(z.url({ protocol: /^https?$/, hostname: /./ })),
  photos: z.array(z.object({
    receipt: signedToken,
    alt: z.string().trim().max(PRODUCT_ALT_LIMIT).optional(),
  })).min(1).max(MAX_PRODUCT_PHOTOS),
  _honey: z.string().max(200).optional(),
});

const expired = 'This form has expired. Reload the page and try again.';
const slowDown = 'Too many requests. Please wait a minute and try again.';

export async function uploadListingPhoto(formData: FormData) {
  const submission = signedToken.safeParse(formData.get('submission'));
  const file = formData.get('file');
  const honey = formData.get('_honey');
  const error = 'The image could not be uploaded. Try again or choose another image.';
  if ((honey !== null && typeof honey !== 'string') || checkHoneypot({ _honey: honey })) return { error };
  if (!submission.success || !(file instanceof File)) return { error: 'Choose an image to upload.' };
  try {
    const submissionId = readProductSubmission(submission.data);
    if (!submissionId) return { error: expired };
    if (!(await allowProductRequest('PRODUCT_UPLOAD_LIMITER'))) return { error: slowDown };
    const receipt = await uploadProductPhoto(submissionId, file);
    return receipt ? { receipt } : { error: 'Use a JPEG, PNG, or WebP image up to 4 MB.' };
  } catch {
    return { error };
  }
}

export async function submitListing(input: unknown) {
  const parsed = listingSchema.safeParse(input);
  if (!parsed.success) return { error: 'Check the listing details, link, and photo descriptions.' };
  const { submission, title, sellerName, description, website, photos, _honey } = parsed.data;
  const error = 'The product could not be submitted. Try again.';
  if (checkHoneypot({ _honey })) return { error };
  try {
    const submissionId = readProductSubmission(submission);
    if (!submissionId) return { error: expired };

    const images: ProductListing['images'] = [];
    const seen = new Set<string>();
    for (const { receipt, alt } of photos) {
      const asset = readProductPhoto(submissionId, receipt);
      if (!asset || seen.has(asset.public_id)) return { error: 'Provide 1–4 distinct photos uploaded for this listing.' };
      seen.add(asset.public_id);
      images.push({
        _type: 'productPhoto', _key: String(images.length + 1), alt: alt || title,
        image: { ...asset, _type: 'cloudinary.asset', _version: 1 },
      });
    }

    if (!(await allowProductRequest('PRODUCT_SUBMIT_LIMITER'))) return { error: slowDown };
    await saveProductSubmission(submissionId, { title, sellerName, description, website, images });
    return { submitted: true };
  } catch {
    return { error };
  }
}
