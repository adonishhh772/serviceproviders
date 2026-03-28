'use client';

import { FormEvent, useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils/cn';
import { accountApi } from '@/features/settings/api/accountApi';
import { providerProfileApi } from '@/features/settings/api/providerProfileApi';

type AccountFormState = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type ProviderFormState = {
  companyName: string;
  displayName: string;
  tradeCategory: string;
  basePostcode: string;
  serviceRadius: number;
  availabilitySlots: string[];
  acceptsEmergency: boolean;
};

type NotificationKey = 'jobReminders' | 'quoteFollowUps' | 'productUpdates' | 'smsAlerts';
type VerificationStatus = 'unverified' | 'pending' | 'verified';

const defaultNotifications: Record<NotificationKey, boolean> = {
  jobReminders: true,
  quoteFollowUps: true,
  productUpdates: false,
  smsAlerts: true,
};

export function SettingsScreen() {
  const session = useAuthStore((state) => state.session);
  const user = session?.user;
  const roles = user?.roles ?? [];
  const isProvider = roles.includes('PROVIDER');
  const isSuperAdmin = roles.includes('SUPER_ADMIN');

  const [accountForm, setAccountForm] = useState<AccountFormState>({
    fullName: user?.full_name ?? '',
    email: user?.email ?? '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [providerForm, setProviderForm] = useState<ProviderFormState>({
    companyName: '',
    displayName: '',
    tradeCategory: '',
    basePostcode: '',
    serviceRadius: 25,
    availabilitySlots: ['Weekdays · 8am – 6pm'],
    acceptsEmergency: true,
  });
  const [notifications, setNotifications] = useState(() => {
    const stored = user?.notification_preferences as Record<NotificationKey, boolean> | undefined;
    return stored ? { ...defaultNotifications, ...stored } : defaultNotifications;
  });
  const [accountStatus, setAccountStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [accountError, setAccountError] = useState<string | null>(null);
  const [providerStatus, setProviderStatus] = useState<'idle' | 'loading' | 'saving' | 'saved'>('idle');
  const [providerError, setProviderError] = useState<string | null>(null);
  const [notificationStatus, setNotificationStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('unverified');
  const [verificationNotes, setVerificationNotes] = useState('Upload required documents to begin verification.');
  const [providerVerificationForm, setProviderVerificationForm] = useState({
    tradingName: '',
    registrationNumber: '',
    documentUrl: '',
  });
  const [providerDocument, setProviderDocument] = useState<File | null>(null);
  const [businessVerificationForm, setBusinessVerificationForm] = useState({
    businessName: '',
    registrationNumber: '',
    taxId: '',
  });
  const [businessDocument, setBusinessDocument] = useState<File | null>(null);
  const [availabilityInput, setAvailabilityInput] = useState('');

  useEffect(() => {
    setAccountForm((prev) => ({
      ...prev,
      fullName: user?.full_name ?? prev.fullName,
      email: user?.email ?? prev.email,
      phone: user?.phone ?? prev.phone,
    }));
  }, [user?.full_name, user?.email, user?.phone]);

  useEffect(() => {
    if (user?.notification_preferences) {
      setNotifications((prev) => ({ ...prev, ...(user.notification_preferences as Record<NotificationKey, boolean>) }));
    }
  }, [user?.notification_preferences]);

  useEffect(() => {
    if (!isProvider) return;
    setProviderStatus('loading');
    setProviderError(null);
    providerProfileApi
      .getSelf()
      .then((profile) => {
        setProviderForm((prev) => ({
          ...prev,
          companyName: profile.company_name ?? '',
          displayName: profile.display_name ?? '',
          tradeCategory: profile.bio ?? '',
          basePostcode: profile.base_postcode ?? '',
          serviceRadius: profile.service_radius_km ?? 25,
          availabilitySlots: profile.availability_slots ?? ['Weekdays · 8am – 6pm'],
        }));
        setAvailabilityInput('');
      })
      .catch((error) => {
        setProviderError(error instanceof Error ? error.message : 'Unable to load provider profile.');
      })
      .finally(() => setProviderStatus('idle'));
  }, [isProvider]);

  useEffect(() => {
    const hasProviderFile = Boolean(providerDocument);
    const hasBusinessFile = Boolean(businessDocument);
    if (!hasProviderFile && !hasBusinessFile) {
      setVerificationStatus('unverified');
      setVerificationNotes('Upload required documents to begin verification.');
    } else if (verificationStatus === 'verified') {
      setVerificationNotes(`Profile verified on ${new Date().toLocaleDateString()}`);
    }
  }, [providerDocument, businessDocument]);

  const updateAccountField = (field: keyof AccountFormState, value: string) => {
    setAccountForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateProviderField = <T extends keyof ProviderFormState>(field: T, value: ProviderFormState[T]) => {
    setProviderForm((prev) => ({ ...prev, [field]: value }));
  };

  const addAvailabilitySlot = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setProviderForm((prev) =>
      prev.availabilitySlots.includes(trimmed)
        ? prev
        : { ...prev, availabilitySlots: [...prev.availabilitySlots, trimmed] },
    );
  };

  const removeAvailabilitySlot = (value: string) => {
    setProviderForm((prev) => ({
      ...prev,
      availabilitySlots: prev.availabilitySlots.filter((slot) => slot !== value),
    }));
  };

  const simulatePersist = (setter: (state: 'idle' | 'saving' | 'saved') => void) => {
    setter('saving');
    setTimeout(() => {
      setter('saved');
      setTimeout(() => setter('idle'), 2500);
    }, 600);
  };

  const handleAccountSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (accountForm.password && accountForm.password !== accountForm.confirmPassword) {
      setAccountError('Passwords do not match.');
      return;
    }
    setAccountError(null);
    setAccountStatus('saving');
    try {
      const payload: { full_name: string; phone?: string | null; password?: string } = {
        full_name: accountForm.fullName,
        phone: accountForm.phone || null,
      };
      if (accountForm.password) {
        payload.password = accountForm.password;
      }
      const updatedUser = await accountApi.updateProfile(payload);
      useAuthStore.setState((state) => ({
        session: state.session ? { ...state.session, user: updatedUser } : state.session,
      }));
      setAccountForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setAccountStatus('saved');
      setTimeout(() => setAccountStatus('idle'), 2000);
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Unable to update account.');
      setAccountStatus('idle');
    }
  };

  const handleProviderSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isProvider) return;
    setProviderError(null);
    setProviderStatus('saving');
    try {
      const payload = {
        company_name: providerForm.companyName || undefined,
        display_name: providerForm.displayName || providerForm.companyName || undefined,
        bio: providerForm.tradeCategory || undefined,
        base_postcode: providerForm.basePostcode || undefined,
        service_radius_km: providerForm.serviceRadius,
        availability_slots: providerForm.availabilitySlots,
      };
      const updated = await providerProfileApi.updateSelf(payload);
      setProviderForm((prev) => ({
        ...prev,
        companyName: updated.company_name ?? '',
        displayName: updated.display_name ?? '',
        tradeCategory: updated.bio ?? '',
        basePostcode: updated.base_postcode ?? '',
        serviceRadius: updated.service_radius_km ?? 25,
        availabilitySlots: updated.availability_slots ?? [],
      }));
      setProviderStatus('saved');
      setTimeout(() => setProviderStatus('idle'), 2000);
    } catch (error) {
      setProviderError(error instanceof Error ? error.message : 'Unable to update provider profile.');
      setProviderStatus('idle');
    }
  };

  const handleNotificationSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotificationStatus('saving');
    try {
      const payload = { notification_preferences: notifications };
      const updatedUser = await accountApi.updateProfile(payload);
      useAuthStore.setState((state) => ({
        session: state.session ? { ...state.session, user: updatedUser } : state.session,
      }));
      setNotificationStatus('saved');
      setTimeout(() => setNotificationStatus('idle'), 2000);
    } catch (error) {
      setNotificationStatus('idle');
    }
  };

  const finalizeVerification = () => {
    setVerificationStatus('verified');
    setVerificationNotes(`Profile verified on ${new Date().toLocaleDateString()}`);
  };

  const handleProviderVerificationSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!providerDocument && !providerVerificationForm.documentUrl) {
      setVerificationStatus('unverified');
      setVerificationNotes('Upload at least one document before submitting.');
      return;
    }
    simulatePersist(() => setVerificationStatus('pending'));
    setVerificationNotes('Compliance team reviewing submitted documents (1–2 business days).');
    setTimeout(finalizeVerification, 2500);
  };

  const handleBusinessVerificationSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!businessDocument) {
      setVerificationStatus('unverified');
      setVerificationNotes('Upload a compliance document before submitting.');
      return;
    }
    simulatePersist(() => setVerificationStatus('pending'));
    setVerificationNotes('Business verification in progress.');
    setTimeout(finalizeVerification, 2500);
  };

  const toggleNotification = (key: NotificationKey) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const notificationMeta: Record<NotificationKey, { label: string; description: string }> = {
    jobReminders: {
      label: 'Job reminders',
      description: 'Receive reminders before a scheduled job begins.',
    },
    quoteFollowUps: {
      label: 'Quote follow-ups',
      description: 'Prompts to respond to outstanding quote requests.',
    },
    productUpdates: {
      label: 'Product announcements',
      description: 'Occasional updates about new features or improvements.',
    },
    smsAlerts: {
      label: 'SMS alerts',
      description: 'Critical operational alerts via text message.',
    },
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your account, provider profile, and notification preferences."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Account details" description="Update your personal information and login credentials.">
          <form className="space-y-4" onSubmit={handleAccountSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-slate-600">
                Full name
                <input
                  required
                  value={accountForm.fullName}
                  onChange={(event) => updateAccountField('fullName', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Email address
                <input
                  required
                  type="email"
                  value={accountForm.email}
                  onChange={(event) => updateAccountField('email', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm text-slate-600">
                Phone number
                <input
                  value={accountForm.phone}
                  onChange={(event) => updateAccountField('phone', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="+44 7700 900123"
                />
              </label>
              <div />
              <label className="text-sm text-slate-600">
                New password
                <input
                  type="password"
                  value={accountForm.password}
                  onChange={(event) => updateAccountField('password', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="Leave blank to keep existing"
                />
              </label>
              <label className="text-sm text-slate-600">
                Confirm password
                <input
                  type="password"
                  value={accountForm.confirmPassword}
                  onChange={(event) => updateAccountField('confirmPassword', event.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
              disabled={accountStatus === 'saving'}
            >
              {accountStatus === 'saving' ? 'Saving…' : accountStatus === 'saved' ? 'Saved' : 'Save changes'}
            </button>
            {accountError && <p className="text-sm text-rose-600">{accountError}</p>}
          </form>
        </SectionCard>

        <SectionCard
          title="Provider profile"
          description={
            isProvider
              ? 'Keep your public profile and service coverage up to date.'
              : 'Enable provider access to manage operational information.'
          }
        >
          {isProvider ? (
            providerStatus === 'loading' ? (
              <p className="text-sm text-slate-500">Loading provider profile…</p>
            ) : (
              <form className="space-y-4" onSubmit={handleProviderSubmit}>
                <label className="text-sm text-slate-600">
                  Trading name
                  <input
                    value={providerForm.companyName}
                    onChange={(event) => updateProviderField('companyName', event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="e.g. SwiftFix Plumbing"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Display name
                  <input
                    value={providerForm.displayName}
                    onChange={(event) => updateProviderField('displayName', event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="Displayed to customers"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Trade category
                  <input
                    value={providerForm.tradeCategory}
                    onChange={(event) => updateProviderField('tradeCategory', event.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="Heating, landscaping, etc."
                  />
                </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm text-slate-600">
                  Base postcode
                  <input
                    value={providerForm.basePostcode}
                    onChange={(event) => updateProviderField('basePostcode', event.target.value.toUpperCase())}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="SW1A 1AA"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  Service radius (km)
                  <input
                    type="number"
                    min={5}
                    max={200}
                    value={providerForm.serviceRadius}
                    onChange={(event) => updateProviderField('serviceRadius', Number(event.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </label>
              </div>
              <div className="text-sm text-slate-600">
                <p>Availability windows</p>
                <p className="text-xs text-slate-500">Add multiple slots to clarify when you operate.</p>
                <div className="mt-2 flex gap-2">
                  <input
                    value={availabilityInput}
                    onChange={(event) => setAvailabilityInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        addAvailabilitySlot(availabilityInput);
                        setAvailabilityInput('');
                      }
                    }}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="Weekends · 9am – 3pm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addAvailabilitySlot(availabilityInput);
                      setAvailabilityInput('');
                    }}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {providerForm.availabilitySlots.map((slot) => (
                    <span
                      key={slot}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
                    >
                      {slot}
                      <button
                        type="button"
                        onClick={() => removeAvailabilitySlot(slot)}
                        className="text-slate-400 hover:text-slate-700"
                        aria-label={`Remove ${slot}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {['Weekdays · 8am – 6pm', 'Evenings · 6pm – 10pm', 'Weekends · 9am – 5pm'].map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => addAvailabilitySlot(slot)}
                      className="rounded-full border border-slate-200 px-3 py-1 text-slate-600 transition hover:border-slate-300"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Accept emergency jobs</p>
                  <p className="text-xs text-slate-500">Show up in searches that require rapid response.</p>
                </div>
                <Toggle
                  checked={providerForm.acceptsEmergency}
                  onChange={() => updateProviderField('acceptsEmergency', !providerForm.acceptsEmergency)}
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                disabled={providerStatus === 'saving'}
              >
                {providerStatus === 'saving' ? 'Saving…' : providerStatus === 'saved' ? 'Saved' : 'Save profile'}
              </button>
              {providerError && <p className="text-sm text-rose-600">{providerError}</p>}
            </form>
          )
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-600">
              Connect your account to a provider profile to manage company information, compliance documents, and service
              availability. Admins can enable provider mode from the RBAC settings.
            </div>
          )}
        </SectionCard>
      </div>

      {!isSuperAdmin && isProvider ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Provider verification"
            description="Upload compliance details so customers know they can trust your company."
          >
            <StatusPill status={verificationStatus} notes={verificationNotes} />
            <form className="mt-4 space-y-4" onSubmit={handleProviderVerificationSubmit}>
              <label className="text-sm text-slate-600">
                Trading name
                <input
                  value={providerVerificationForm.tradingName}
                  onChange={(event) =>
                    setProviderVerificationForm((prev) => ({ ...prev, tradingName: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="SwiftFix Ltd"
                  required
                />
              </label>
              <label className="text-sm text-slate-600">
                Company registration / VAT
                <input
                  value={providerVerificationForm.registrationNumber}
                  onChange={(event) =>
                    setProviderVerificationForm((prev) => ({ ...prev, registrationNumber: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="12345678"
                  required
                />
              </label>
              <label className="text-sm text-slate-600">
                Supporting document
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(event) => setProviderDocument(event.target.files?.[0] ?? null)}
                  className="mt-1 w-full rounded-xl border border-dashed border-slate-300 px-3 py-2 text-sm"
                />
                {providerDocument && (
                  <p className="mt-1 text-xs text-slate-500">Uploaded: {providerDocument.name}</p>
                )}
              </label>
              <label className="text-sm text-slate-600">
                Document link
                <input
                  type="url"
                  value={providerVerificationForm.documentUrl}
                  onChange={(event) =>
                    setProviderVerificationForm((prev) => ({ ...prev, documentUrl: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="https://drive..."
                />
              </label>
              <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                Submit for verification
              </button>
            </form>
          </SectionCard>

          <SectionCard
            title="Provider checklist"
            description="Track what’s still needed for provider approval."
          >
            <Checklist
              items={[
                { label: 'Identity document uploaded', complete: Boolean(providerDocument) },
                { label: 'Insurance certificate current', complete: verificationStatus !== 'unverified' },
                { label: 'Trading address confirmed', complete: Boolean(providerForm.basePostcode) },
                { label: 'Service radius configured', complete: Boolean(providerForm.serviceRadius) },
              ]}
            />
            <button
              onClick={() => setVerificationStatus('pending')}
              className="mt-4 inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Refresh status
            </button>
          </SectionCard>
        </div>
      ) : null}

      {!isSuperAdmin && !isProvider ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <SectionCard
            title="Business verification"
            description="Submit ownership and compliance documents for business-owner approval."
          >
            <StatusPill status={verificationStatus} notes={verificationNotes} />
            <form className="mt-4 space-y-4" onSubmit={handleBusinessVerificationSubmit}>
              <label className="text-sm text-slate-600">
                Business name
                <input
                  value={businessVerificationForm.businessName}
                  onChange={(event) =>
                    setBusinessVerificationForm((prev) => ({ ...prev, businessName: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="ServiceHub Operations"
                  required
                />
              </label>
              <label className="text-sm text-slate-600">
                Registration number
                <input
                  value={businessVerificationForm.registrationNumber}
                  onChange={(event) =>
                    setBusinessVerificationForm((prev) => ({ ...prev, registrationNumber: event.target.value }))
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="SC123456"
                  required
                />
              </label>
              <label className="text-sm text-slate-600">
                Tax ID
                <input
                  value={businessVerificationForm.taxId}
                  onChange={(event) => setBusinessVerificationForm((prev) => ({ ...prev, taxId: event.target.value }))}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="GB123456789"
                />
              </label>
              <label className="text-sm text-slate-600">
                Upload certificate
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={(event) => setBusinessDocument(event.target.files?.[0] ?? null)}
                  className="mt-1 w-full rounded-xl border border-dashed border-slate-300 px-3 py-2 text-sm"
                />
                {businessDocument && (
                  <p className="mt-1 text-xs text-slate-500">Uploaded: {businessDocument.name}</p>
                )}
              </label>
              <button type="submit" className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
                Submit documents
              </button>
            </form>
          </SectionCard>

          <SectionCard
            title="Business checklist"
            description="Complete all steps to unlock payouts and team management."
          >
            <Checklist
              items={[
                { label: 'Company registered', complete: Boolean(businessVerificationForm.registrationNumber) },
                { label: 'Tax ID provided', complete: Boolean(businessVerificationForm.taxId) },
                { label: 'Compliance document uploaded', complete: Boolean(businessDocument) },
                { label: 'Primary contact verified', complete: verificationStatus === 'verified' },
              ]}
            />
            <button
              onClick={() => setVerificationStatus('pending')}
              className="mt-4 inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
            >
              Refresh status
            </button>
          </SectionCard>
        </div>
      ) : null}

      <SectionCard title="Notification preferences" description="Choose how you stay informed about activity.">
        <form className="space-y-4" onSubmit={handleNotificationSubmit}>
          <div className="divide-y divide-slate-100">
            {(Object.keys(notificationMeta) as NotificationKey[]).map((key) => (
              <label key={key} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{notificationMeta[key].label}</p>
                  <p className="text-xs text-slate-500">{notificationMeta[key].description}</p>
                </div>
                <Toggle checked={notifications[key]} onChange={() => toggleNotification(key)} />
              </label>
            ))}
          </div>
          <button
            type="submit"
            className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            disabled={notificationStatus === 'saving'}
          >
            {notificationStatus === 'saving'
              ? 'Saving…'
              : notificationStatus === 'saved'
                ? 'Saved'
                : 'Update notifications'}
          </button>
        </form>
      </SectionCard>
    </div>
  );
}

function StatusPill({ status, notes }: { status: VerificationStatus; notes: string }) {
  return (
    <>
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold',
          status === 'verified'
            ? 'bg-emerald-50 text-emerald-600'
            : status === 'pending'
              ? 'bg-amber-50 text-amber-700'
              : 'bg-rose-50 text-rose-600',
        )}
      >
        {status === 'verified' ? 'Verified' : status === 'pending' ? 'In review' : 'Action required'}
      </span>
      <p className="mt-2 text-sm text-slate-600">{notes}</p>
    </>
  );
}

function Checklist({ items }: { items: { label: string; complete: boolean }[] }) {
  return (
    <ul className="space-y-3 text-sm">
      {items.map((item) => (
        <li key={item.label} className="flex items-start gap-2">
          <span
            className={cn(
              'mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px]',
              item.complete ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-slate-400',
            )}
          >
            {item.complete ? '✓' : ''}
          </span>
          <span className={cn(item.complete ? 'text-slate-800' : 'text-slate-500')}>{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className={cn(
        'inline-flex h-6 w-11 items-center rounded-full border border-transparent px-0.5 transition',
        checked ? 'bg-brand-600' : 'bg-slate-200'
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 rounded-full bg-white shadow transition',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}
