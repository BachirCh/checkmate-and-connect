import { getPendingReviewCounts } from '@/lib/admin/pending';
import { getAdminSession } from '@/lib/auth/dal';
import AdminShell from './AdminShell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  const pending = session ? await getPendingReviewCounts().catch((error: unknown) => {
    console.error('Could not load sidebar review counts:', error);
    return undefined;
  }) : undefined;

  return <AdminShell pending={pending}>{children}</AdminShell>;
}
