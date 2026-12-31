'use server';

import { revalidatePath } from 'next/cache';
import { verifySession } from '@/lib/auth/dal';
import { deleteReviewedProduct, reviewPendingProduct, type ReviewDecision } from '@/lib/products/submissions';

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

export async function deleteProduct(id: string, status: ReviewDecision) {
  await verifySession();
  if (status !== 'approved' && status !== 'rejected') return { error: 'Invalid product status.' };

  try {
    if (!(await deleteReviewedProduct(id, status))) {
      return { error: 'This listing was already removed or changed status. Refresh the page and try again.' };
    }
    revalidatePath('/admin/products');
    if (status === 'approved') revalidatePath('/products');
    return {};
  } catch (error) {
    console.error('Product deletion failed:', error);
    return { error: 'Could not delete the product. Refresh the page and try again.' };
  }
}
