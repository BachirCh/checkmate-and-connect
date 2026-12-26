'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/Button';
import { reviewProduct } from './actions';

export function ReviewActions({ id }: { id: string }) {
  const [error, formAction, pending] = useActionState(async (_: string | null, form: FormData) => {
    const decision = form.get('decision');
    if (decision !== 'approved' && decision !== 'rejected') return 'Choose a review decision.';
    const result = await reviewProduct(id, decision);
    return result.error ?? null;
  }, null);

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="decision" value="approved" disabled={pending}>Approve</Button>
        <Button type="submit" name="decision" value="rejected" variant="secondary" disabled={pending}>Reject</Button>
      </div>
      {pending && <p role="status" className="text-secondary">Saving…</p>}
      {error && <p role="alert" className="text-negative">{error}</p>}
    </form>
  );
}
