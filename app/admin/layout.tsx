import type { Metadata } from 'next';
import { getPendingReviewCounts } from '@/lib/admin/pending';
import { getAdminSession } from '@/lib/auth/dal';
import { pageMetadata } from '@/lib/seo/metadata';
import AdminShell from './AdminShell';

export const metadata: Metadata = pageMetadata({
  title: 'Organiser dashboard',
  description: 'Sign in to manage Checkmate & Connect members, products and feedback.',
  path: '/admin',
});

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  const pending = session ? await getPendingReviewCounts().catch((error: unknown) => {
    console.error('Could not load sidebar review counts:', error);
    return undefined;
  }) : undefined;

  return <AdminShell pending={pending}>{children}</AdminShell>;
}
