'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { SummaryStrip } from '@/components/shared/SummaryStrip';
import { SectionCard } from '@/components/shared/SectionCard';
import { TimelineCard } from '@/components/shared/TimelineCard';
import { DetailSidePanel } from '@/components/shared/DetailSidePanel';
import { EmptyState } from '@/components/shared/EmptyState';
import { StatusChip } from '@/components/shared/StatusChip';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useProvidersData } from '@/features/providers/hooks/useProvidersData';
import { onboardingMeta, providerStatusMeta } from '@/features/providers/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

export function ProviderDetailsScreen({ providerId }: { providerId: string }) {
  const router = useRouter();
  const { getProviderById, canReadProviders, status, error, refresh } = useProvidersData();
  const { can } = usePermissions();
  const canApprove = can('providers.approve');
  const canWrite = can('providers.write');

  const provider = useMemo(() => getProviderById(providerId), [getProviderById, providerId]);
  const isLoading = status === 'idle' || status === 'loading';

  if (!canReadProviders) {
    return (
      <SectionCard title="Access restricted">
        <EmptyState
          title="Provider directory is admin-only"
          description="You need provider management privileges to view this page."
        />
      </SectionCard>
    );
  }

  if (isLoading) {
    return <LoadingState label="Loading provider profile..." />;
  }

  if (error) {
    return (
      <SectionCard title="Provider details">
        <ErrorState
          title="Unable to load provider"
          description={error}
          action={
            <button
              onClick={refresh}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow"
            >
              Retry
            </button>
          }
        />
      </SectionCard>
    );
  }

  if (!provider) {
    return (
      <SectionCard title="Provider not found">
        <EmptyState
          title="We couldn't find this provider"
          description="It may have been removed."
          action={
            <button
              onClick={() => router.push('/providers')}
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Back to providers
            </button>
          }
        />
      </SectionCard>
    );
  }

  const summaryItems = [
    {
      label: 'Status',
      value: providerStatusMeta[provider.status].label,
      description: provider.active ? 'Active on marketplace' : 'Not receiving jobs',
      tone: providerStatusMeta[provider.status].tone,
    },
    {
      label: 'Onboarding',
      value: onboardingMeta[provider.onboarding].label,
      description: provider.type,
      tone: onboardingMeta[provider.onboarding].tone,
    },
    {
      label: 'Performance',
      value: provider.rating,
      description: `${provider.jobsCompleted} jobs`,
    },
    {
      label: 'Member since',
      value: provider.joined,
      description: provider.profile.address,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={provider.name}
        description={`${provider.trade} · ${provider.type}`}
        actions={
          <button
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
            onClick={() => router.push('/providers')}
          >
            Back to providers
          </button>
        }
      />

      <SummaryStrip items={summaryItems} />

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="space-y-4">
          <SectionCard title="Profile details">
            <dl className="grid gap-4 sm:grid-cols-2 text-sm text-slate-600">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Email</dt>
                <dd className="font-semibold text-slate-900">{provider.profile.email}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Phone</dt>
                <dd>{provider.profile.phone}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Address</dt>
                <dd>{provider.profile.address}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Provider type</dt>
                <dd>{provider.type}</dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Services offered" description="Top services currently enabled.">
            <div className="grid gap-3">
              {provider.services.map((service) => (
                <div key={service.id} className="rounded-2xl border border-slate-100 p-3">
                  <p className="text-sm font-semibold text-slate-900">{service.name}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{service.rate}</span>
                    <span>•</span>
                    <span>{service.bookingMode}</span>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="grid gap-4 md:grid-cols-2">
            <SectionCard title="Service area">
              <p className="text-sm text-slate-700">{provider.serviceArea}</p>
              <p className="mt-2 rounded-xl bg-slate-50/80 p-3 text-xs text-slate-500">
                Map preview coming soon once the backend is connected.
              </p>
            </SectionCard>
            <SectionCard title="Availability">
              <ul className="space-y-2 text-sm text-slate-700">
                {provider.availability.map((slot) => (
                  <li key={slot.day} className="flex items-center justify-between">
                    <span>{slot.day}</span>
                    <span className="font-medium text-slate-900">{slot.value}</span>
                  </li>
                ))}
              </ul>
            </SectionCard>
          </div>

          <SectionCard title="Verification" description="Documents and compliance placeholders.">
            <div className="space-y-3">
              {provider.verifications.map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-2">
                  <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                  <span className="text-xs text-slate-500">{item.status}</span>
                </div>
              ))}
            </div>
          </SectionCard>

          <TimelineCard title="Ratings & activity" events={provider.recentActivity} />
        </div>

        <div className="space-y-4">
          <DetailSidePanel
            title="Admin actions"
            description="Actions respond to permissions."
            actions={[
              ...(canWrite ? [{ label: 'Edit provider', tone: 'primary' as const }] : []),
              ...(canApprove
                ? [{ label: provider.onboarding === 'Verified' ? 'Suspend provider' : 'Review onboarding', tone: 'ghost' as const }]
                : []),
              { label: 'Message provider', tone: 'ghost' as const },
            ]}
            footer="These actions are placeholders until real workflows are connected."
          />
        </div>
      </div>
    </div>
  );
}
