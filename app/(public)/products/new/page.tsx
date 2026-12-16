import type { Metadata } from 'next';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PageHeader } from '@/components/ui/PageHeader';
import { getProductAccess } from '@/lib/products/access';
import { newProductSubmission } from '@/lib/products/uploads';
import { signOutProductAccount } from './actions';
import { ProductSignIn, ProductForm } from './forms';

export const metadata: Metadata = {
  title: 'Add a product',
  robots: { index: false },
};

export default async function NewProductPage() {
  const access = await getProductAccess().catch(() => ({ status: 'unavailable' as const }));
  const uploadsConfigured = process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_API_KEY
    && process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const submission = access.status === 'signed-in' && uploadsConfigured
    ? newProductSubmission(access.userId) : null;

  return (
    <main>
      <PageHeader
        eyebrow="Community products"
        title="Add a product"
        lead="Share something you sell with the Checkmate & Connect community. An organizer reviews each product before it appears."
      />
      <Container>
        <div className="mx-auto max-w-2xl space-y-6 pb-24">
          <div className="space-y-6 rounded-card border border-line bg-surface p-6 md:p-10">
            {access.status === 'signed-out' && <ProductSignIn />}
            {access.status === 'signed-in' && submission && <ProductForm submission={submission} />}
            {(access.status === 'unavailable' || (access.status === 'signed-in' && !submission)) && (
              <p>Product publishing is temporarily unavailable. Please try again later.</p>
            )}
            {access.status === 'signed-in' && (
              <form action={signOutProductAccount}>
                <Button type="submit" variant="secondary">Sign out</Button>
              </form>
            )}
          </div>
          <ButtonLink href="/products" variant="secondary">Back to products</ButtonLink>
        </div>
      </Container>
    </main>
  );
}
