'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { AuthFormCard } from '@/components/public/auth/AuthFormCard';
import { AuthField } from '@/components/public/auth/AuthField';

export function LoginForm() {
  const login = useAuthStore((state) => state.login);
  const router = useRouter();
  const params = useSearchParams();
  const [remember, setRemember] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      setFormError(null);
      const nextPath = params.get('next') || '/account';
      router.replace(nextPath);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unable to sign in. Please try again.';
      setFormError(message);
    },
  });

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    mutation.mutate({ email, password });
  };

  return (
    <AuthFormCard
      footer={
        <p>
          New to ServiceHub?{' '}
          <Link href="/register" className="font-semibold text-brand-600">
            Create an account
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <AuthField
          label="Email"
          type="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <AuthField
          label="Password"
          type="password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="flex items-center justify-between text-sm text-slate-600">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300"
            />
            Remember me
          </label>
          <Link href="/forgot-password" className="font-semibold text-brand-600">
            Forgot password?
          </Link>
        </div>
        {formError && <p className="text-sm font-semibold text-rose-600">{formError}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </AuthFormCard>
  );
}
