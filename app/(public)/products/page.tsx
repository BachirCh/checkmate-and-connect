import type { Metadata } from 'next';
import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { DepthText } from '@/components/ui/DepthText';
import { PageHeader } from '@/components/ui/PageHeader';
import { cloudinaryUrl, type CloudinaryAsset } from '@/lib/cloudinary/url';
import { client } from '@/lib/sanity/client';
import { productsQuery } from '@/lib/sanity/queries';

// The Cloudflare deployment doesn't have a shared ISR cache. Read on request
// so publishes and Studio removals are visible without waiting for a deploy.
export const revalidate = 0;

type Product = {
  id: string;
  title: string;
  sellerName: string;
  description: string;
  website: string;
  cover: {
    image: CloudinaryAsset | null;
    alt: string;
    caption: string | null;
  } | null;
};

export const metadata: Metadata = {
  title: 'Products',
  description: 'Explore products shared with the Checkmate & Connect community.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage() {
  const products = await client.fetch<Product[]>(productsQuery, {}, { perspective: 'published' });

  return (
    <main>
      <PageHeader
        eyebrow="Community listings"
        title={<>Community <DepthText text="products" className="italic" /></>}
        lead="Discover products shared with the Checkmate & Connect community."
      />
      <Container>
        <div className="mb-8">
          <ButtonLink href="/products/new">Add a product</ButtonLink>
        </div>
        <section aria-label="Product catalogue" className="space-y-8 pb-24">
          {products.length === 0 && (
            <div className="rounded-card border border-line bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight">No products listed yet.</h2>
            </div>
          )}
          {products.map(({ id, title, sellerName, description, website, cover }) => {
            const asset = cover?.image;
            const src = cloudinaryUrl(asset, { width: 960 }) ?? asset?.secure_url;
            const hasCover = cover && src;

            return (
              <article
                key={id}
                className={`overflow-hidden rounded-card border border-line bg-surface ${hasCover ? 'md:grid md:grid-cols-2' : ''}`}
              >
                {hasCover ? (
                  <figure className="flex flex-col border-b border-line bg-raised md:border-b-0 md:border-r">
                    <div className="relative aspect-[4/3] flex-1 md:aspect-auto md:min-h-64">
                      <Image
                        src={src}
                        alt={cover.alt || title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                    {cover.caption && (
                      <figcaption className="px-6 py-3 text-sm text-secondary">{cover.caption}</figcaption>
                    )}
                  </figure>
                ) : null}
                <div className="p-6 md:p-12">
                  <p className="text-eyebrow font-semibold uppercase text-secondary">Community listing</p>
                  <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">{title}</h2>
                  <p className="mt-2 text-ui text-secondary">Sold by {sellerName}</p>
                  <p className="mt-4 text-body text-secondary">{description}</p>
                  <ButtonLink href={website} className="mt-6">Visit {title}</ButtonLink>
                </div>
              </article>
            );
          })}
        </section>
      </Container>
    </main>
  );
}
