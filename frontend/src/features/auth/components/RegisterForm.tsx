'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Role } from '@/types/auth';

const accountTypes = [
  { label: 'Company', value: 'company' },
  { label: 'Sole Provider', value: 'sole' },
];

export function RegisterForm() {
  const login = useAuthStore((state) => state.login);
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

  const showCompany = accountType === 'company';

  const updateField = (name: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      alert('Passwords do not match');
      return;
    }
    login({ email: form.email, role: 'PROVIDER' });
    router.replace('/dashboard');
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
              onClick={() => setAccountType(type.value as 'company' | 'sole')}
              className={`rounded-2xl border px-4 py-3 text-left ${
                accountType === type.value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <p className="font-semibold">Register as {type.label}</p>
              <p className="text-xs">{type.value === 'company' ? 'For registered businesses' : 'For independent pros'}</p>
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
              onChange={(e) => updateField('fullName', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Phone
            <input
              required
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          {showCompany && (
            <label className="text-sm text-slate-600">
              Company name
              <input
                required
                value={form.companyName}
                onChange={(e) => updateField('companyName', e.target.value)}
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
              onChange={(e) => updateField('password', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Confirm password
            <input
              required
              type="password"
              value={form.confirm}
              onChange={(e) => updateField('confirm', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-600">
            Trade category (optional)
            <input
              value={form.tradeCategory}
              onChange={(e) => updateField('tradeCategory', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-sm text-slate-600">
            Service area / Postcode (optional)
            <input
              value={form.postcode}
              onChange={(e) => updateField('postcode', e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white"
        >
          Create account
        </button>
      </div>
    </form>
  );
}
