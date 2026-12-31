import type { Metadata } from 'next';
import { SubmissionConfirmation } from '@/components/ui/SubmissionConfirmation';
import { site } from '@/lib/site';
import { pageMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Application submitted',
  description: 'Thanks for applying to join the Checkmate & Connect member directory.',
  path: '/join/confirmation',
  robots: { index: false, follow: false },
});

const STEPS = [
  'An organiser reviews your submission.',
  'Once approved, your profile appears in the member directory.',
  `Come and meet people on Wednesday at ${site.event.venueName}.`,
];

export default function ConfirmationPage() {
  return (
    <SubmissionConfirmation
      eyebrow="Application received"
      description="Thanks for adding yourself to the directory. Nothing else is needed from you right now."
      steps={STEPS}
      browseHref="/members"
      browseLabel="See the directory"
    />
  );
}
