import type { Metadata } from 'next';
import { connection } from 'next/server';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { newProductSubmission } from '@/lib/products/uploads';
import { ProductForm } from './forms';

export const metadata: Metadata = {
  title: 'Add a product',
  robots: { index: false },
};

const STEPS = [
  'An organizer reviews your submission.',
  'If approved, your product appears in the catalogue.',
  'Visitors can follow your link to learn more.',
];

export default async function NewProductPage() {
  // Issue a fresh, expiring token for each form rather than caching it with the page.
  await connection();
  const uploadsConfigured = process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_API_KEY
    && process.env.CLOUDINARY_CLOUD_NAME;
  const submission = uploadsConfigured ? newProductSubmission() : null;

  return (
    <main>
      <PageHeader
        eyebrow="Community products"
        title="Add a product"
        lead="Submit a new product for organizers’ review."
      />
      <section className="pb-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
            <div className="space-y-6">
              <div className="rounded-card border border-line bg-surface p-6 md:p-10">
                {submission ? <ProductForm key={submission} submission={submission} /> : (
                  <p>Product submissions are temporarily unavailable. Please try again later.</p>
                )}
              </div>
              <ButtonLink href="/products" variant="secondary">Back to products</ButtonLink>
            </div>

            <aside className="lg:pt-2">
              <h2 className="text-eyebrow font-semibold uppercase text-lime">
                What happens next
              </h2>
              <ol className="mt-6 space-y-5">
                {STEPS.map((step, i) => (
                  <li key={step} className="flex gap-4">
                    <span
                      aria-hidden
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-pill border border-line font-display text-caption font-semibold text-secondary"
                    >
                      {i + 1}
                    </span>
                    <span className="text-caption text-secondary">{step}</span>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </Container>
      </section>
    </main>
  );
}
