'use client';

import { useActionState } from 'react';
import { login } from '@/app/actions/auth';
import { fieldClass } from '@/components/forms/FormField';
import { buttonClass } from '@/components/ui/Button';

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(login, null);

  return (
    <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 sm:p-8">
      <h1 className="mb-6 text-stat font-bold">Admin Login</h1>

      <form action={formAction} className="space-y-6">
        {/* Email field */}
        <div>
          <label htmlFor="email" className="mb-2 block text-caption font-medium">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            className={fieldClass}
            placeholder="admin@example.com"
          />
          {state?.errors?.email && (
            <p className="mt-2 text-sm text-negative">{state.errors.email[0]}</p>
          )}
        </div>

        {/* Password field */}
        <div>
          <label htmlFor="password" className="mb-2 block text-caption font-medium">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            className={fieldClass}
            placeholder="Enter your password"
          />
          {state?.errors?.password && (
            <p className="mt-2 text-sm text-negative">{state.errors.password[0]}</p>
          )}
        </div>

        {/* General error message */}
        {state?.message && (
          <div role="alert" className="rounded-input border border-line bg-raised p-4">
            <p className="text-sm text-negative">{state.message}</p>
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={isPending}
          className={buttonClass('primary', 'w-full disabled:cursor-not-allowed disabled:opacity-50')}
        >
          {isPending ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
