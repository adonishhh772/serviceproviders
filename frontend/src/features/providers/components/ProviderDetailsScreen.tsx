'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { SummaryStrip } from '@/components/shared/SummaryStrip';
import { SectionCard } from '@/components/shared/SectionCard';
import { TimelineCard } from '@/components/shared/TimelineCard';
import { DetailSidePanel } from '@/components/shared/DetailSidePanel';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { useProviderProfile } from '@/features/providers/hooks/useProviderProfile';
import { useProviderMutations } from '@/features/providers/hooks/useProviderMutations';
import { onboardingMeta, providerStatusMeta, providerTypeMeta } from '@/features/providers/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

const formatMonthYear = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(new Date(value));

const formatFullDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(value));

export function ProviderDetailsScreen({ providerId }: { providerId: string }) {
  const router = useRouter();
  const { can } = usePermissions();
  const canApprove = can('providers.approve');
  const canWrite = can('providers.write');
  const { canReadProviders, provider, isLoading, isError, error, refetch } = useProviderProfile(providerId);
  const { approveProvider, suspendProvider, rejectProvider, isMutating } = useProviderMutations();

  const statusMeta = provider ? providerStatusMeta[provider.isActive ? 'active' : 'inactive'] : null;
  const onboardingStatusMeta = provider ? onboardingMeta[provider.onboardingStatus] : null;

  const summaryItems = useMemo(() => {
    if (!provider || !statusMeta || !onboardingStatusMeta) return [];
    return [
      {
        label: 'Status',
        value: statusMeta.label,
        description: provider.isActive ? 'Active on marketplace' : 'Temporarily offline',
        tone: statusMeta.tone,
      },
      {
        label: 'Onboarding',
        value: onboardingStatusMeta.label,
        description: providerTypeMeta[provider.providerType].label,
        tone: onboardingStatusMeta.tone,
      },
      {
        label: 'Service radius',
        value: provider.serviceRadiusKm ? `${provider.serviceRadiusKm}km` : 'Not set',
        description: provider.basePostcode ? `Base at ${provider.basePostcode}` : 'Base location pending',
      },
      {
        label: 'Member since',
        value: formatMonthYear(provider.createdAt),
        description: `Updated ${formatFullDate(provider.updatedAt)}`,
      },
    ];
  }, [provider, statusMeta, onboardingStatusMeta]);

  const handleAction = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await refetch();
    } catch (err) {
      console.error(err);
    }
  };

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

  if (isError) {
    return (
      <SectionCard title="Provider details">
        <ErrorState
          title="Unable to load provider"
          description={error ?? 'Something went wrong while loading this profile.'}
          action={
            <button
              onClick={() => refetch()}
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

  return (
    <div className="space-y-6">
      <PageHeader
        title={provider.displayName}
        description={`${providerTypeMeta[provider.providerType].label}${
          provider.companyName ? ` · ${provider.companyName}` : ''
        }`}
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
            <dl className="grid gap-4 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Display name</dt>
                <dd className="font-semibold text-slate-900">{provider.displayName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Company</dt>
                <dd>{provider.companyName ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Phone</dt>
                <dd>{provider.phone ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Provider type</dt>
                <dd>{providerTypeMeta[provider.providerType].label}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Base postcode</dt>
                <dd>{provider.basePostcode ?? 'Not provided'}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-500">Service radius</dt>
                <dd>{provider.serviceRadiusKm ? `${provider.serviceRadiusKm}km` : 'Not provided'}</dd>
              </div>
              <div className="md:col-span-2">
                <dt className="text-xs uppercase tracking-wide text-slate-500">Bio</dt>
                <dd>{provider.bio ?? 'No bio yet'}</dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard title="Services offered" description="Live assignments will appear once providers can opt in.">
            <EmptyState
              title="No services connected"
              description="Service mapping will display once the provider links their catalogue."
            />
          </SectionCard>

          <div className="grid gap-4 md:grid-cols-2">
            <SectionCard title="Service area">
              <p className="text-sm text-slate-700">
                {provider.basePostcode ? `Operating from ${provider.basePostcode}` : 'Base postcode pending'}
              </p>
              <p className="mt-2 rounded-xl bg-slate-50/80 p-3 text-xs text-slate-500">
                Map preview coming soon once service areas are synced from the backend.
              </p>
            </SectionCard>
            <SectionCard title="Availability">
              <p className="text-sm text-slate-700">Availability scheduling is not yet connected.</p>
            </SectionCard>
          </div>

          <SectionCard title="Verification" description="Onboarding status reflects compliance progress.">
            <div className="rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-600">
              Current state: <span className="font-semibold text-slate-900">{onboardingStatusMeta?.label}</span>
            </div>
          </SectionCard>

          <TimelineCard title="Ratings & activity" events={[]} />
        </div>

        <div className="space-y-4">
          <DetailSidePanel
            title="Admin actions"
            description="Actions respond to permissions."
            actions={[
              ...(canWrite ? [{ label: 'Edit provider', tone: 'primary' as const, disabled: true }] : []),
              ...(canApprove
                ? [
                    provider.onboardingStatus !== 'approved'
                      ? {
                          label: 'Approve provider',
                          tone: 'primary' as const,
                          disabled: isMutating,
                          onClick: () => handleAction(() => approveProvider(provider.id)),
                        }
                      : {
                          label: 'Suspend provider',
                          tone: 'ghost' as const,
                          disabled: isMutating,
                          onClick: () => handleAction(() => suspendProvider(provider.id)),
                        },
                    {
                      label: 'Reject provider',
                      tone: 'danger' as const,
                      disabled: isMutating,
                      onClick: () => handleAction(() => rejectProvider(provider.id)),
                    },
                  ]
                : []),
            ]}
            footer="Provider actions are wired to the FastAPI backend."
          />
        </div>
      </div>
    </div>
  );
}
