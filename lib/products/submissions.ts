import 'server-only';
import type { CloudinaryAsset } from '@/lib/cloudinary/url';
import { writeClient } from '@/lib/sanity/write-client';

export type ProductListing = {
  title: string;
  sellerName: string;
  description: string;
  website: string;
  images: { _type: 'productPhoto'; _key: string; alt: string; image: CloudinaryAsset }[];
};

export type ReviewDecision = 'approved' | 'rejected';
export type ReviewStatus = 'pending' | ReviewDecision;

type ReviewItem = {
  _id: string;
  _createdAt: string;
  listing: Omit<ProductListing, 'sellerName' | 'images'> & {
    sellerName: string | null;
    images: { _key: string; alt: string | null; image: CloudinaryAsset | null }[] | null;
  };
};

export async function saveProductSubmission(submissionId: string, listing: ProductListing) {
  // Like members, a submission is a normal document that waits on its status.
  // Reusing the form ID makes retries safe, including after a review.
  try {
    await writeClient.create({ _id: submissionId, _type: 'product', status: 'pending', ...listing }, { visibility: 'sync' });
  } catch (error) {
    if (!(await writeClient.getDocument(submissionId))) throw error;
  }
}

// path("*") leaves out Studio drafts.
const reviewSelection = `*[_type == "product" && _id in path("*") && coalesce(status, "approved") == $status]`;
const reviewOptions = { perspective: 'raw', cache: 'no-store' } as const;

const reviewQuery = `${reviewSelection} | order(_createdAt desc) {
  _id, _createdAt,
  "listing": {
    title, description, website,
    "sellerName": coalesce(seller->name, sellerName),
    images[]{_key, alt, image}
  }
}`;

export function getProductsForReview(status: ReviewStatus) {
  return writeClient.fetch<ReviewItem[]>(reviewQuery, { status }, reviewOptions);
}

export function countPendingProducts() {
  return writeClient.fetch<number>(`count(${reviewSelection})`, { status: 'pending' }, reviewOptions);
}

async function getProduct(id: string) {
  if (typeof id !== 'string' || !/^[\w-]{1,128}$/.test(id)) return null;
  const doc = await writeClient.getDocument<{ _type: string; _rev: string; status?: ReviewStatus }>(id);
  return doc?._type === 'product' ? doc : null;
}

export async function reviewPendingProduct(id: string, decision: ReviewDecision) {
  const doc = await getProduct(id);
  if (doc?.status !== 'pending') return false;

  await writeClient.patch(id).ifRevisionId(doc._rev).set({ status: decision }).commit({ visibility: 'sync' });
  return true;
}

export async function deleteReviewedProduct(id: string, status: ReviewDecision) {
  const doc = await getProduct(id);
  if (!doc || (doc.status ?? 'approved') !== status) return false;

  // Check the revision in the same transaction so a concurrent edit or status change cannot be deleted.
  await writeClient.transaction()
    .patch(id, (patch) => patch.ifRevisionId(doc._rev).set({ status }))
    .delete(id)
    .commit({ visibility: 'sync' });
  return true;
}
