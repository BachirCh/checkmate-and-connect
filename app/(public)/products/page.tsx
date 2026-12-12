import type { Metadata } from 'next';
import Image from 'next/image';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { DepthText } from '@/components/ui/DepthText';
import { PageHeader } from '@/components/ui/PageHeader';
import { cloudinaryUrl, type CloudinaryAsset } from '@/lib/cloudinary/url';
import { client } from '@/lib/sanity/client';
import { productsQuery } from '@/lib/sanity/queries';

export const revalidate = 86400;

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
  description: 'Explore products from Checkmate & Connect members.',
  alternates: { canonical: '/products' },
};

export default async function ProductsPage() {
  const products = await client.fetch<Product[]>(productsQuery, {}, { perspective: 'published' });

  return (
    <main>
      <PageHeader
        eyebrow="Community products"
        title={<>What members <DepthText text="sell" className="italic" /></>}
        lead="Discover products from the people you meet on Wednesdays."
      />
      <Container>
        <section aria-label="Product catalogue" className="space-y-8 pb-24">
          {products.length === 0 && (
            <div className="rounded-card border border-line bg-surface px-6 py-16 text-center">
              <h2 className="font-display text-3xl font-bold tracking-tight">No products listed yet.</h2>
            </div>
          )}
          {products.map(({ id, title, sellerName, description, website, cover }) => {
            const asset = cover?.image;
            const src = cloudinaryUrl(asset, { width: 960 }) ?? asset?.secure_url;
            const hasCover = cover && asset?.width && asset.height && src;

            return (
              <article
                key={id}
                className={`overflow-hidden rounded-card border border-line bg-surface ${hasCover ? 'md:grid md:grid-cols-2' : ''}`}
              >
                {hasCover ? (
                  <figure className="border-b border-line bg-raised md:border-b-0 md:border-r">
                    <Image
                      src={src}
                      alt={cover.alt}
                      width={asset.width}
                      height={asset.height}
                      unoptimized
                      className="h-auto w-full"
                    />
                    {cover.caption && (
                      <figcaption className="px-6 py-3 text-sm text-secondary">{cover.caption}</figcaption>
                    )}
                  </figure>
                ) : null}
                <div className="p-6 md:p-12">
                  <p className="text-eyebrow font-semibold uppercase text-secondary">Member listing</p>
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
