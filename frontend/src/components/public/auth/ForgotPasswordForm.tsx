'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authService } from '@/features/auth/services/authService';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: authService.requestPasswordReset,
    onSuccess: () => {
      setFormError(null);
      setSubmitted(true);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unable to send reset link. Please try again.';
      setFormError(message);
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    mutation.mutate(email);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-700">
          Email address
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </label>
        <p className="text-xs text-slate-500">
          We&apos;ll send a secure link to reset your password. If you no longer have access to this email, contact
          support.
        </p>
      </div>
      {submitted && !formError && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
          Check your inbox for a reset email. The link expires in 30 minutes.
        </p>
      )}
      {formError && <p className="text-sm text-rose-600">{formError}</p>}
      <button
        type="submit"
        disabled={mutation.isPending}
        className="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending ? 'Sending...' : 'Send reset link'}
      </button>
    </form>
  );
}
