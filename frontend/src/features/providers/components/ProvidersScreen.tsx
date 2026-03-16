'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import {
  Provider,
  OnboardingStatus,
  ProviderStatus,
  ProviderType,
  onboardingMeta,
  providerStatusMeta,
} from '@/features/providers/types';
import { useProvidersData } from '@/features/providers/hooks/useProvidersData';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

type TableProvider = Provider;

export function ProvidersScreen() {
  const router = useRouter();
  const { providers, canReadProviders, status, error, refresh } = useProvidersData();
  const { can } = usePermissions();
  const canWrite = can('providers.write');
  const canApprove = can('providers.approve');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProviderStatus>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | ProviderType>('all');
  const [onboardingFilter, setOnboardingFilter] = useState<'all' | OnboardingStatus>('all');

  const filteredProviders = useMemo(() => {
    return providers.filter((provider) => {
      const matchesStatus = statusFilter === 'all' || provider.status === statusFilter;
      const matchesType = typeFilter === 'all' || provider.type === typeFilter;
      const matchesOnboarding = onboardingFilter === 'all' || provider.onboarding === onboardingFilter;
      const target = `${provider.name} ${provider.trade} ${provider.profile.address}`.toLowerCase();
      const matchesSearch = target.includes(search.trim().toLowerCase());
      return matchesStatus && matchesType && matchesOnboarding && matchesSearch;
    });
  }, [providers, statusFilter, typeFilter, onboardingFilter, search]);

  const columns = useMemo<ColumnDef<TableProvider>[]>(() => {
    return [
      {
        header: 'Provider',
        accessorKey: 'name',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.original.name}</p>
            <p className="text-xs text-slate-500">{row.original.trade}</p>
          </div>
        ),
      },
      {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.type}</span>,
      },
      {
        header: 'Onboarding',
        accessorKey: 'onboarding',
        cell: ({ row }) => {
          const meta = onboardingMeta[row.original.onboarding];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const meta = providerStatusMeta[row.original.status];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Activity',
        accessorKey: 'jobsCompleted',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.jobsCompleted} jobs</p>
            <p className="text-xs text-slate-500">Rating {row.original.rating}</p>
          </div>
        ),
      },
      {
        header: 'Joined',
        accessorKey: 'joined',
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.joined}</span>,
      },
    ];
  }, []);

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Providers"
        description="Manage onboarding, compliance, and availability across your provider network."
      />

      <FilterBar
        searchPlaceholder="Search providers, trades, or locations"
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            id: 'status',
            label: 'Status',
            value: statusFilter,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'Active' },
              { label: 'Paused', value: 'Paused' },
              { label: 'Suspended', value: 'Suspended' },
            ],
            onChange: (val) => setStatusFilter(val as typeof statusFilter),
          },
          {
            id: 'type',
            label: 'Provider type',
            value: typeFilter,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Sole Provider', value: 'Sole Provider' },
              { label: 'Company', value: 'Company' },
            ],
            onChange: (val) => setTypeFilter(val as typeof typeFilter),
          },
          {
            id: 'onboarding',
            label: 'Onboarding',
            value: onboardingFilter,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Verified', value: 'Verified' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Action Required', value: 'Action Required' },
            ],
            onChange: (val) => setOnboardingFilter(val as typeof onboardingFilter),
          },
        ]}
      />

      <SectionCard title="Providers list" description="Admin-only visibility for compliance and audits.">
        <DataStateBoundary
          isLoading={status === 'idle' || status === 'loading'}
          error={error}
          isEmpty={filteredProviders.length === 0}
          loadingLabel="Loading providers..."
          emptyTitle="No providers found"
          emptyDescription="Adjust filters or onboard a new provider."
          onRetry={refresh}
        >
          <DataTable
            data={filteredProviders}
            columns={columns}
            dense
            onRowClick={(provider) => router.push(`/providers/${provider.id}`)}
            rowActions={(provider) => (
              <div className="flex gap-2">
                <button
                  className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                  onClick={() => router.push(`/providers/${provider.id}`)}
                >
                  View
                </button>
                {canWrite && (
                  <button className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-brand-600">
                    Edit
                  </button>
                )}
                {canApprove && provider.onboarding !== 'Verified' && (
                  <button className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                    Review
                  </button>
                )}
              </div>
            )}
          />
        </DataStateBoundary>
      </SectionCard>
    </div>
  );
}
