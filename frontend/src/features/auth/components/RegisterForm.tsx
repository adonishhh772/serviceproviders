'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';

const accountTypes: { label: string; value: 'company' | 'sole' }[] = [
  { label: 'Company', value: 'company' },
  { label: 'Sole Provider', value: 'sole' },
];

export function RegisterForm() {
  const register = useAuthStore((state) => state.register);
  const router = useRouter();
  const [accountType, setAccountType] = useState<'company' | 'sole'>('company');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
    companyName: '',
    tradeCategory: '',
    postcode: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      setFormError(null);
      router.replace('/dashboard');
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      setFormError(message);
    },
  });

  const showCompanyFields = accountType === 'company';

  const updateField = (name: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (form.password !== form.confirm) {
      setFormError('Passwords do not match.');
      return;
    }
    setFormError(null);
    mutation.mutate({
      fullName: form.fullName,
      email: form.email,
      phone: form.phone,
      password: form.password,
      accountType,
      companyName: showCompanyFields ? form.companyName : undefined,
      tradeCategory: form.tradeCategory || undefined,
      postcode: form.postcode || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
        <p className="text-sm text-slate-500">Choose your account type to get started.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {accountTypes.map((type) => (
            <button
              type="button"
              key={type.value}
              onClick={() => setAccountType(type.value)}
              className={`rounded-2xl border px-4 py-3 text-left ${
                accountType === type.value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <p className="font-semibold">Register as {type.label}</p>
              <p className="text-xs">
                {type.value === 'company' ? 'For registered businesses' : 'For independent pros'}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-600">
            Full name
            <input
              required
              value={form.fullName}
              onChange={(event) => updateField('fullName', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Phone
            <input
              required
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          {showCompanyFields && (
            <label className="text-sm text-slate-600">
              Company name
              <input
                required
                value={form.companyName}
                onChange={(event) => updateField('companyName', event.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
          )}
          <label className="text-sm text-slate-600">
            Password
            <input
              required
              type="password"
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Confirm password
            <input
              required
              type="password"
              value={form.confirm}
              onChange={(event) => updateField('confirm', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-600">
            Trade category (optional)
            <input
              value={form.tradeCategory}
              onChange={(event) => updateField('tradeCategory', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Service area / Postcode (optional)
            <input
              value={form.postcode}
              onChange={(event) => updateField('postcode', event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        {formError && <p className="text-sm text-rose-600">{formError}</p>}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </div>
    </form>
  );
}
