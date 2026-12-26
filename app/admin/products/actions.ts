'use server';

import { revalidatePath } from 'next/cache';
import { verifySession } from '@/lib/auth/dal';
import { reviewPendingProduct, type ReviewDecision } from '@/lib/products/submissions';

export async function reviewProduct(id: string, decision: ReviewDecision) {
  await verifySession();
  if (decision !== 'approved' && decision !== 'rejected') return { error: 'Invalid review action.' };

  try {
    if (!(await reviewPendingProduct(id, decision))) return { error: 'This product is no longer pending.' };
    revalidatePath('/admin', 'layout');
    if (decision === 'approved') revalidatePath('/products');
    return {};
  } catch (error) {
    console.error('Product review failed:', error);
    return { error: 'Could not save your decision. Refresh the page and try again.' };
  }
}
