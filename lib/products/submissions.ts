import 'server-only';
import type { CloudinaryAsset } from '@/lib/cloudinary/url';
import { writeClient } from '@/lib/sanity/write-client';

const submissionPrefix = 'productSubmissions.';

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
  // Dot-separated Sanity IDs are private. Reusing the form ID makes retries
  // safe, including after the admin has reviewed the submission.
  const _id = `${submissionPrefix}${submissionId}`;
  try {
    await writeClient.create({ _id, _type: 'productSubmission', status: 'pending', listing }, { visibility: 'sync' });
  } catch (error) {
    if (!(await writeClient.getDocument(_id))) throw error;
  }
}

const listingProjection = `{
  title, description, website,
  "sellerName": coalesce(seller->name, sellerName),
  images[]{_key, alt, image}
}`;

// Include listings from before the private queue, without including drafts.
const reviewSelection = `*[
  (_type == "productSubmission" && _id in path("${submissionPrefix}*") && status == $status && $status != "approved") ||
  (_type == "product" && _id in path("*") && coalesce(status, "approved") == $status)
]`;
const reviewOptions = { perspective: 'raw', cache: 'no-store' } as const;

const reviewQuery = `${reviewSelection} | order(_createdAt desc) {
  _id, _createdAt,
  "listing": select(_type == "productSubmission" => listing${listingProjection}, @${listingProjection})
}`;

export function getProductsForReview(status: ReviewStatus) {
  return writeClient.fetch<ReviewItem[]>(reviewQuery, { status }, reviewOptions);
}

export function countPendingProducts() {
  return writeClient.fetch<number>(`count(${reviewSelection})`, { status: 'pending' }, reviewOptions);
}

function getReviewDocumentType(id: string) {
  if (typeof id !== 'string') return null;
  if (/^productSubmissions\.[\w-]{36}$/.test(id)) return 'productSubmission';
  return /^[\w-]{1,128}$/.test(id) ? 'product' : null;
}

export async function reviewPendingProduct(id: string, decision: ReviewDecision) {
  const type = getReviewDocumentType(id);
  if (!type) return false;
  const isSubmission = type === 'productSubmission';

  const doc = await writeClient.getDocument<{
    _type: string;
    _rev: string;
    status?: ReviewStatus;
    listing?: ProductListing;
  }>(id);
  if (!doc || doc.status !== 'pending' || doc._type !== type) {
    return false;
  }
  if (isSubmission && !doc.listing) return false;

  const publish = isSubmission && decision === 'approved';
  const transaction = writeClient.transaction().patch(id, (patch) => {
    const update = patch.ifRevisionId(doc._rev).set({ status: decision });
    // Keep an idempotency marker, not a second copy of the approved listing.
    return publish ? update.unset(['listing']) : update;
  });
  if (publish && doc.listing) {
    const { title, sellerName, description, website, images } = doc.listing;
    transaction.create({ _type: 'product', status: 'approved', title, sellerName, description, website, images });
  }

  // The revision check prevents concurrent approvals from creating two listings.
  await transaction.commit({ visibility: 'sync' });
  return true;
}

export async function deleteReviewedProduct(id: string, status: ReviewDecision) {
  const type = getReviewDocumentType(id);
  if (!type || (type === 'productSubmission' && status !== 'rejected')) return false;

  const doc = await writeClient.getDocument<{ status?: ReviewStatus }>(id);
  if (!doc || doc._type !== type) return false;
  const currentStatus = type === 'product' ? doc.status ?? 'approved' : doc.status;
  if (currentStatus !== status) return false;

  // Check the revision in the same transaction so a concurrent edit or status change cannot be deleted.
  const transaction = writeClient.transaction().patch(id, (patch) => {
    const update = patch.ifRevisionId(doc._rev);
    if (type === 'productSubmission') {
      // Remove the rejected listing but keep an idempotency marker for retries of the original form.
      return update.set({ status: 'deleted' }).unset(['listing']);
    }
    return update.set({ status });
  });
  if (type === 'product') transaction.delete(id);

  await transaction.commit({ visibility: 'sync' });
  return true;
}
