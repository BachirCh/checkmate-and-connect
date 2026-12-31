import Image from 'next/image';
import Link from 'next/link';
import { verifySession } from '@/lib/auth/dal';
import { cloudinaryUrl } from '@/lib/cloudinary/url';
import { getProductsForReview } from '@/lib/products/submissions';
import { DeleteProductButton } from './DeleteProductButton';
import { ReviewActions } from './ReviewActions';

const statuses = ['pending', 'approved', 'rejected'] as const;

function httpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

export default async function ProductManagementPage({ searchParams }: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await verifySession();
  const { status: filter } = await searchParams;
  const status = filter === 'approved' || filter === 'rejected' ? filter : 'pending';
  const products = await getProductsForReview(status);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-2 text-stat font-bold sm:text-h2">Product Management</h1>
        <p className="text-secondary">
          {products.length} {status} {products.length === 1 ? 'product' : 'products'}
        </p>
      </div>

      <nav aria-label="Product review status" className="flex flex-wrap gap-x-6 border-b border-line">
        {statuses.map((tab) => (
          <Link
            key={tab}
            href={`/admin/products?status=${tab}`}
            aria-current={tab === status ? 'page' : undefined}
            className={`border-b-2 px-1 pb-3 text-ui font-medium capitalize focus-visible:outline-2 focus-visible:outline-lime ${
              tab === status ? 'border-lime text-lime' : 'border-transparent text-secondary hover:text-ink'
            }`}
          >
            {tab}
          </Link>
        ))}
      </nav>

      {products.length === 0 && <p className="text-secondary">No {status} products.</p>}
      {products.map(({ _id, _createdAt, listing }) => {
        const website = httpUrl(listing.website);
        return (
          <article key={_id} className="space-y-4 rounded-card border border-line bg-surface p-6">
            <div>
              <h2 className="break-words text-xl font-bold">{listing.title}</h2>
              {listing.sellerName && <p className="break-words text-secondary">Sold by {listing.sellerName}</p>}
              <time className="text-sm text-muted" dateTime={_createdAt}>
                {new Date(_createdAt).toLocaleDateString('en', { dateStyle: 'medium', timeZone: 'UTC' })}
              </time>
            </div>
            <p className="whitespace-pre-wrap break-words">{listing.description}</p>
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className="block break-all text-lime underline">
                {website}
              </a>
            )}
            {listing.images?.length ? (
              <div className="grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
                {listing.images.map(({ _key, image, alt }) => {
                  const original = image?.secure_url && httpUrl(image.secure_url);
                  const src = cloudinaryUrl(image, { width: 400 }) ?? original;
                  if (!src || !original) return null;
                  return (
                    <a key={_key} href={original} target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden rounded-input bg-raised">
                      <Image src={src} alt={alt || listing.title} fill unoptimized className="object-contain" />
                    </a>
                  );
                })}
              </div>
            ) : null}
            {status === 'pending' ? (
              <ReviewActions id={_id} />
            ) : (
              <DeleteProductButton id={_id} title={listing.title} status={status} />
            )}
          </article>
        );
      })}
    </div>
  );
}
