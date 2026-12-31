'use client';

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/Button';
import type { ReviewDecision } from '@/lib/products/submissions';
import { deleteProduct } from './actions';

export function DeleteProductButton({ id, title, status }: {
  id: string;
  title: string;
  status: ReviewDecision;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    const message = status === 'approved'
      ? `Delete “${title}” and remove it from the public catalogue? This cannot be undone.`
      : `Permanently delete “${title}”?`;
    if (!window.confirm(message)) return;

    setError(undefined);
    startTransition(async () => {
      const result = await deleteProduct(id, status);
      setError(result.error);
    });
  }

  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        className="border-negative/40 text-negative disabled:cursor-not-allowed disabled:opacity-50"
        aria-label={`${pending ? 'Deleting' : 'Delete'} ${title}`}
        onClick={handleDelete}
        disabled={pending}
      >
        {pending ? 'Deleting…' : 'Delete'}
      </Button>
      {error && <p role="alert" className="text-negative">{error}</p>}
    </div>
  );
}
