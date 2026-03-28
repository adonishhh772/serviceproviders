'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { AuthFormCard } from '@/components/public/auth/AuthFormCard';
import { AuthField } from '@/components/public/auth/AuthField';

const defaultForm = {
  fullName: '',
  email: '',
  phone: '',
  postcode: '',
  password: '',
  confirmPassword: '',
};

export function RegisterForm() {
  const register = useAuthStore((state) => state.register);
  const router = useRouter();
  const [form, setForm] = useState(defaultForm);
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      setFormError(null);
      router.replace('/account');
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      setFormError(message);
    },
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    setFormError(null);
    mutation.mutate({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
      postcode: form.postcode || undefined,
      accountType: 'sole',
    });
  };

  return (
    <AuthFormCard
      footer={
        <div className="space-y-2">
          <p>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-brand-600">
              Sign in
            </Link>
          </p>
          <p className="text-xs text-slate-500">
            Create an account to track bookings, manage addresses, and enjoy faster checkout.
          </p>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <AuthField
          label="Full name"
          placeholder="Sarah Johnson"
          required
          value={form.fullName}
          onChange={(event) => updateField('fullName', event.target.value)}
        />
        <AuthField
          label="Email"
          type="email"
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
        />
        <AuthField
          label="Phone"
          type="tel"
          placeholder="+44 7700 123456"
          required
          value={form.phone}
          onChange={(event) => updateField('phone', event.target.value)}
        />
        <AuthField
          label="Postcode (optional)"
          placeholder="SW1A 1AA"
          value={form.postcode}
          onChange={(event) => updateField('postcode', event.target.value)}
        />
        <AuthField
          label="Password"
          type="password"
          placeholder="Create a password"
          required
          value={form.password}
          onChange={(event) => updateField('password', event.target.value)}
        />
        <AuthField
          label="Confirm password"
          type="password"
          placeholder="Repeat password"
          required
          value={form.confirmPassword}
          onChange={(event) => updateField('confirmPassword', event.target.value)}
        />
        {formError && <p className="text-sm font-semibold text-rose-600">{formError}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-full bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthFormCard>
  );
}
