import type { Metadata } from 'next';
import { SubmissionConfirmation } from '@/components/ui/SubmissionConfirmation';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Application submitted',
  robots: { index: false, follow: false },
};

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
