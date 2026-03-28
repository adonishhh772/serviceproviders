'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';

const accountRoles = [
  { label: 'Book services', value: 'user' as const, description: 'Homeowners, renters, personal accounts.' },
  { label: 'Offer services', value: 'business' as const, description: 'Companies and independent providers.' },
];

const providerTypes: { label: string; value: 'company' | 'sole' }[] = [
  { label: 'Company', value: 'company' },
  { label: 'Sole provider', value: 'sole' },
];

export function RegisterForm() {
  const register = useAuthStore((state) => state.register);
  const router = useRouter();
  const [accountRole, setAccountRole] = useState<'user' | 'business'>('user');
  const [providerType, setProviderType] = useState<'company' | 'sole'>('company');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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

  const isBusiness = accountRole === 'business';
  const showCompanyFields = isBusiness && providerType === 'company';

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
      accountRole,
      providerType: isBusiness ? providerType : undefined,
      companyName: showCompanyFields ? form.companyName : undefined,
      tradeCategory: form.tradeCategory || undefined,
      postcode: form.postcode || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
          <p className="text-sm text-slate-500">Tell us whether you are booking services or offering them.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {accountRoles.map((role) => (
            <button
              key={role.value}
              type="button"
              onClick={() => setAccountRole(role.value)}
              className={`rounded-2xl border px-4 py-3 text-left ${
                accountRole === role.value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <p className="font-semibold">{role.label}</p>
              <p className="text-xs">{role.description}</p>
            </button>
          ))}
        </div>
        {isBusiness && (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-900">Provider type</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {providerTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setProviderType(type.value)}
                  className={`rounded-2xl border px-4 py-3 text-left ${
                    providerType === type.value
                      ? 'border-brand-500 bg-brand-50 text-brand-700'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <p className="font-semibold">{type.label}</p>
                  <p className="text-xs">
                    {type.value === 'company' ? 'Registered business entities' : 'Self-employed professionals'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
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
            <div className="relative mt-1">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-12 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-2 px-2 text-sm font-semibold text-slate-500"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
          <label className="text-sm text-slate-600">
            Confirm password
            <div className="relative mt-1">
              <input
                required
                type={showConfirmPassword ? 'text' : 'password'}
                value={form.confirm}
                onChange={(event) => updateField('confirm', event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-12 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-2 px-2 text-sm font-semibold text-slate-500"
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {isBusiness && (
            <>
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
            </>
          )}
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
