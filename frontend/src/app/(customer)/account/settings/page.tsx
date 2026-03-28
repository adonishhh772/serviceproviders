'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AccountShell } from '@/components/public/account/AccountShell';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { useAuthStore } from '@/store/authStore';
import { accountApi } from '@/features/settings/api/accountApi';

type AccountFormState = {
  fullName: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type NotificationKey = 'jobReminders' | 'quoteFollowUps' | 'productUpdates' | 'smsAlerts';

const notificationOptions: { key: NotificationKey; label: string; description: string }[] = [
  {
    key: 'jobReminders',
    label: 'Job updates',
    description: 'Status alerts when a provider is en route or a job is completed.',
  },
  {
    key: 'quoteFollowUps',
    label: 'Quote reminders',
    description: 'Get nudges to review quotes that need your approval.',
  },
  { key: 'productUpdates', label: 'Product news', description: 'Occasional tips and platform announcements.' },
  { key: 'smsAlerts', label: 'SMS alerts', description: 'Critical updates delivered via text message.' },
];

const defaultNotifications: Record<NotificationKey, boolean> = {
  jobReminders: true,
  quoteFollowUps: true,
  productUpdates: false,
  smsAlerts: true,
};

export default function AccountSettingsPage() {
  useProtectedRoute({ loginPath: '/login' });
  const session = useAuthStore((state) => state.session);
  const user = session?.user;

  const [accountForm, setAccountForm] = useState<AccountFormState>({
    fullName: user?.full_name ?? '',
    phone: user?.phone ?? '',
    password: '',
    confirmPassword: '',
  });
  const [notifications, setNotifications] = useState<Record<NotificationKey, boolean>>(() => {
    const prefs = user?.notification_preferences as Record<NotificationKey, boolean> | undefined;
    return prefs ? { ...defaultNotifications, ...prefs } : defaultNotifications;
  });

  const [accountStatus, setAccountStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [passwordStatus, setPasswordStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [notificationStatus, setNotificationStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [accountError, setAccountError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [notificationError, setNotificationError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setAccountForm((prev) => ({
      ...prev,
      fullName: user.full_name,
      phone: user.phone ?? '',
    }));
    if (user.notification_preferences) {
      setNotifications((prev) => ({ ...prev, ...(user.notification_preferences as Record<NotificationKey, boolean>) }));
    }
  }, [user?.full_name, user?.phone, user?.notification_preferences]);

  const syncUser = (nextUser: typeof user) => {
    useAuthStore.setState((state) => ({
      ...state,
      session: state.session ? { ...state.session, user: nextUser } : state.session,
    }));
  };

  const handleAccountSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAccountError(null);
    setAccountStatus('saving');
    try {
      const updatedUser = await accountApi.updateProfile({
        full_name: accountForm.fullName,
        phone: accountForm.phone || null,
      });
      syncUser(updatedUser);
      setAccountStatus('saved');
      setTimeout(() => setAccountStatus('idle'), 2000);
    } catch (error) {
      setAccountStatus('idle');
      setAccountError(error instanceof Error ? error.message : 'Unable to update profile.');
    }
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accountForm.password) {
      setPasswordError('Enter a new password.');
      return;
    }
    if (accountForm.password !== accountForm.confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    setPasswordError(null);
    setPasswordStatus('saving');
    try {
      await accountApi.updateProfile({ password: accountForm.password });
      setAccountForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setPasswordStatus('saved');
      setTimeout(() => setPasswordStatus('idle'), 2000);
    } catch (error) {
      setPasswordStatus('idle');
      setPasswordError(error instanceof Error ? error.message : 'Unable to update password.');
    }
  };

  const handleNotificationsSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotificationError(null);
    setNotificationStatus('saving');
    try {
      const updatedUser = await accountApi.updateProfile({
        notification_preferences: notifications,
      });
      syncUser(updatedUser);
      setNotificationStatus('saved');
      setTimeout(() => setNotificationStatus('idle'), 2000);
    } catch (error) {
      setNotificationStatus('idle');
      setNotificationError(error instanceof Error ? error.message : 'Unable to update notifications.');
    }
  };

  const updateNotification = (key: NotificationKey, value: boolean) => {
    setNotifications((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <AccountShell>
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-slate-100 p-6">
          <header>
            <h2 className="text-xl font-semibold text-slate-900">Account details</h2>
            <p className="text-sm text-slate-500">Update your basic contact information.</p>
          </header>
          <form className="space-y-4" onSubmit={handleAccountSubmit}>
            <label className="text-sm font-medium text-slate-700">
              Full name
              <input
                required
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={accountForm.fullName}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, fullName: event.target.value }))}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Phone number
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={accountForm.phone}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, phone: event.target.value }))}
                placeholder="+44 7000 000000"
              />
            </label>
            {accountError && <p className="text-sm text-rose-600">{accountError}</p>}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={accountStatus === 'saving'}
                className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {accountStatus === 'saving' ? 'Saving…' : 'Save changes'}
              </button>
              {accountStatus === 'saved' && <span className="text-sm font-semibold text-emerald-600">Saved!</span>}
            </div>
          </form>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-100 p-6">
          <header>
            <h2 className="text-xl font-semibold text-slate-900">Password</h2>
            <p className="text-sm text-slate-500">Set a new password to keep your account secure.</p>
          </header>
          <form className="space-y-4" onSubmit={handlePasswordSubmit}>
            <label className="text-sm font-medium text-slate-700">
              New password
              <input
                type="password"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={accountForm.password}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, password: event.target.value }))}
                placeholder="••••••••"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Confirm password
              <input
                type="password"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                value={accountForm.confirmPassword}
                onChange={(event) => setAccountForm((prev) => ({ ...prev, confirmPassword: event.target.value }))}
                placeholder="Repeat password"
              />
            </label>
            {passwordError && <p className="text-sm text-rose-600">{passwordError}</p>}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={passwordStatus === 'saving'}
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {passwordStatus === 'saving' ? 'Updating…' : 'Update password'}
              </button>
              {passwordStatus === 'saved' && <span className="text-sm font-semibold text-emerald-600">Updated!</span>}
            </div>
          </form>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-100 p-6">
          <header>
            <h2 className="text-xl font-semibold text-slate-900">Notifications</h2>
            <p className="text-sm text-slate-500">Choose how you’d like to stay in the loop.</p>
          </header>
          <form className="space-y-4" onSubmit={handleNotificationsSubmit}>
            <div className="space-y-3">
              {notificationOptions.map((option) => (
                <label
                  key={option.key}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-slate-100 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{option.label}</p>
                    <p className="text-xs text-slate-500">{option.description}</p>
                  </div>
                  <input
                    type="checkbox"
                    className="h-5 w-5 rounded border-slate-300"
                    checked={notifications[option.key]}
                    onChange={(event) => updateNotification(option.key, event.target.checked)}
                  />
                </label>
              ))}
            </div>
            {notificationError && <p className="text-sm text-rose-600">{notificationError}</p>}
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={notificationStatus === 'saving'}
                className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 disabled:opacity-60"
              >
                {notificationStatus === 'saving' ? 'Saving…' : 'Save preferences'}
              </button>
              {notificationStatus === 'saved' && <span className="text-sm font-semibold text-emerald-600">Saved!</span>}
            </div>
          </form>
        </section>
      </div>
    </AccountShell>
  );
}
