import type { Metadata } from 'next';
import { SubmissionConfirmation } from '@/components/ui/SubmissionConfirmation';
import { PRODUCT_REVIEW_STEPS } from '../review-steps';

export const metadata: Metadata = {
  title: 'Product submitted',
  robots: { index: false, follow: false },
};

export default function ProductConfirmationPage() {
  return (
    <SubmissionConfirmation
      eyebrow="Product received"
      description="Thanks for submitting your product. Nothing else is needed right now. If you have questions about your listing, you can contact an organizer directly."
      steps={PRODUCT_REVIEW_STEPS}
      browseHref="/products"
      browseLabel="View catalogue"
    />
  );
}
