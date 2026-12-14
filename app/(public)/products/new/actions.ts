'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getProductAccess } from '@/lib/products/access';
import {
  MAX_PRODUCT_PHOTOS, PRODUCT_ALT_LIMIT, PRODUCT_DESCRIPTION_LIMIT,
  PRODUCT_TITLE_LIMIT, PRODUCT_WEBSITE_LIMIT,
} from '@/lib/products/limits';
import { readProductPhoto, readProductSubmission, uploadProductPhoto } from '@/lib/products/uploads';
import { writeClient } from '@/lib/sanity/write-client';
import { createClient } from '@/lib/supabase/server';

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());
const codeSchema = z.string().trim().regex(/^\d{8}$/);
const signedToken = z.string().max(4096);
const listingSchema = z.object({
  submission: signedToken,
  title: z.string().trim().min(1).max(PRODUCT_TITLE_LIMIT),
  description: z.string().trim().min(1).max(PRODUCT_DESCRIPTION_LIMIT),
  website: z.string().trim().max(PRODUCT_WEBSITE_LIMIT)
    .pipe(z.url({ protocol: /^https?$/, hostname: /./ })),
  photos: z.array(z.object({
    receipt: signedToken,
    alt: z.string().trim().max(PRODUCT_ALT_LIMIT).optional(),
  })).min(1).max(MAX_PRODUCT_PHOTOS),
});

export async function sendProductCode(email: string) {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { error: 'Enter a valid email address.' };
  const supabase = await createClient();
  await supabase.auth.signInWithOtp({ email: parsed.data, options: { shouldCreateUser: false } });
  // Use the same response for unknown accounts and delivery errors.
  return {};
}

export async function verifyProductCode(email: string, code: string) {
  const address = emailSchema.safeParse(email);
  const token = codeSchema.safeParse(code);
  if (!address.success || !token.success) return { error: 'Enter the eight-digit code from your email.' };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email: address.data, token: token.data, type: 'email' });
  if (error) return { error: 'That code is invalid or expired. Try again or request a new code.' };
  redirect('/products/new');
}

export async function signOutProductAccount() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: 'local' });
  redirect('/products/new');
}

export async function uploadListingPhoto(formData: FormData) {
  const submission = signedToken.safeParse(formData.get('submission'));
  const file = formData.get('file');
  if (!submission.success || !(file instanceof File)) return { error: 'Choose an image to upload.' };
  try {
    const access = await getProductAccess();
    if (access.status !== 'approved') return { error: 'An approved member account is required.' };
    const submissionId = readProductSubmission(access.userId, submission.data);
    if (!submissionId) return { error: 'This form has expired. Reload the page and try again.' };
    const receipt = await uploadProductPhoto(access.userId, submissionId, file);
    return receipt ? { receipt } : { error: 'Use a JPEG, PNG, or WebP image up to 4 MB.' };
  } catch {
    return { error: 'The image could not be uploaded. Try again or choose another image.' };
  }
}

export async function publishListing(input: unknown) {
  const parsed = listingSchema.safeParse(input);
  if (!parsed.success) return { error: 'Check the listing details, link, and photo descriptions.' };
  const { submission, title, description, website, photos } = parsed.data;
  try {
    const access = await getProductAccess();
    if (access.status !== 'approved') return { error: 'Your account must be linked to an approved profile to publish.' };
    const submissionId = readProductSubmission(access.userId, submission);
    if (!submissionId) return { error: 'This form has expired. Reload the page and try again.' };

    const images = [];
    const seen = new Set<string>();
    for (const { receipt, alt } of photos) {
      const asset = readProductPhoto(access.userId, submissionId, receipt);
      if (!asset || seen.has(asset.public_id)) return { error: 'Provide 1–4 distinct photos uploaded for this listing.' };
      seen.add(asset.public_id);
      images.push({
        _type: 'productPhoto', _key: String(images.length + 1), alt: alt || title,
        image: { ...asset, _type: 'cloudinary.asset' },
      });
    }

    // A private, non-root marker makes this atomic and retry-safe even if the
    // listing is later deleted. It contains no member or account information.
    const markerId = `productSubmissions.${submissionId}`;
    try {
      await writeClient.transaction()
        .create({ _id: markerId, _type: 'productSubmission' })
        .create({
          _type: 'product', title, description, website, images,
          seller: { _type: 'reference', _ref: access.memberId },
        })
        .commit({ visibility: 'sync' });
    } catch (error) {
      if (!(await writeClient.getDocument(markerId))) throw error;
    }

    revalidatePath('/products');
    return { published: true };
  } catch {
    return { error: 'The listing could not be published. Try again.' };
  }
}
