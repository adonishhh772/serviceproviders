'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { EmptyState } from '@/components/shared/EmptyState';
import { PaginationControls } from '@/components/shared/PaginationControls';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import {
  ProviderProfile,
  OnboardingStatus,
  ProviderType,
  onboardingMeta,
  providerStatusMeta,
  providerTypeMeta,
} from '@/features/providers/types';
import { useProvidersData } from '@/features/providers/hooks/useProvidersData';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

export function ProvidersScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const pageParam = Number(searchParams.get('page') ?? '1');
  const statusParam = (searchParams.get('status') as 'all' | 'active' | 'inactive') ?? 'all';
  const typeParam = (searchParams.get('type') as 'all' | ProviderType) ?? 'all';
  const onboardingParam = (searchParams.get('onboarding') as 'all' | OnboardingStatus) ?? 'all';
  const searchParam = searchParams.get('search') ?? '';
  const [search, setSearch] = useState(searchParam);

  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  const updateQuery = (nextParams: Record<string, string | null>) => {
    const searchCopy = new URLSearchParams(searchParams.toString());
    Object.entries(nextParams).forEach(([key, value]) => {
      if (!value) {
        searchCopy.delete(key);
      } else {
        searchCopy.set(key, value);
      }
    });
    const queryString = searchCopy.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const listParams = {
    page: pageParam,
    pageSize: 20,
    onboardingStatus: onboardingParam === 'all' ? undefined : onboardingParam,
    providerType: typeParam === 'all' ? undefined : typeParam,
    isActive: statusParam === 'all' ? undefined : statusParam === 'active',
  };

  const { providers, canReadProviders, status, error, refresh, totalPages, page } = useProvidersData(listParams);
  const { can } = usePermissions();
  const canWrite = can('providers.write');
  const canApprove = can('providers.approve');

  const filteredProviders = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return providers;
    return providers.filter((provider) => {
      const haystack = `${provider.displayName} ${provider.companyName ?? ''} ${provider.basePostcode ?? ''}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [providers, search]);

  const columns = useMemo<ColumnDef<ProviderProfile>[]>(() => {
    const formatJoinedDate = (value: string) =>
      new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(new Date(value));

    return [
      {
        header: 'Provider',
        accessorKey: 'displayName',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.original.displayName}</p>
            <p className="text-xs text-slate-500">{row.original.companyName ?? '—'}</p>
          </div>
        ),
      },
      {
        header: 'Type',
        accessorKey: 'type',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">{providerTypeMeta[row.original.providerType].label}</span>
        ),
      },
      {
        header: 'Onboarding',
        accessorKey: 'onboarding',
        cell: ({ row }) => {
          const meta = onboardingMeta[row.original.onboardingStatus];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const status: 'active' | 'inactive' = row.original.isActive ? 'active' : 'inactive';
          const meta = providerStatusMeta[status];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Coverage',
        accessorKey: 'basePostcode',
        cell: ({ row }) => {
          const parts = [row.original.basePostcode ?? '—'];
          if (row.original.serviceRadiusKm) {
            parts.push(`${row.original.serviceRadiusKm}km radius`);
          }
          return (
            <div>
              <p className="text-sm text-slate-800">{parts.join(' · ')}</p>
              {row.original.phone && <p className="text-xs text-slate-500">{row.original.phone}</p>}
            </div>
          );
        },
      },
      {
        header: 'Joined',
        accessorKey: 'joined',
        cell: ({ row }) => <span className="text-sm text-slate-700">{formatJoinedDate(row.original.createdAt)}</span>,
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
        onSearchChange={(value) => {
          setSearch(value);
          updateQuery({ search: value || null, page: '1' });
        }}
        filters={[
          {
            id: 'status',
            label: 'Status',
            value: statusParam,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'active' },
              { label: 'Inactive', value: 'inactive' },
            ],
            onChange: (val) => updateQuery({ status: val === 'all' ? null : val, page: '1' }),
          },
          {
            id: 'type',
            label: 'Provider type',
            value: typeParam,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Sole Provider', value: 'sole_provider' },
              { label: 'Company', value: 'company' },
            ],
            onChange: (val) => updateQuery({ type: val === 'all' ? null : val, page: '1' }),
          },
          {
            id: 'onboarding',
            label: 'Onboarding',
            value: onboardingParam,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Pending review', value: 'pending_review' },
              { label: 'Approved', value: 'approved' },
              { label: 'Rejected', value: 'rejected' },
              { label: 'Suspended', value: 'suspended' },
            ],
            onChange: (val) => updateQuery({ onboarding: val === 'all' ? null : val, page: '1' }),
          },
        ]}
      />

      <SectionCard title="Providers list" description="Admin-only visibility for compliance and audits.">
        <DataStateBoundary
          isLoading={status === 'pending'}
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
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(`/providers/${provider.id}`);
                  }}
                >
                  View
                </button>
                {canWrite && (
                  <button className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-brand-600">
                    Edit
                  </button>
                )}
                {canApprove && provider.onboardingStatus !== 'approved' && (
                  <button
                    className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-semibold text-white"
                    onClick={(event) => {
                      event.stopPropagation();
                      router.push(`/providers/${provider.id}`);
                    }}
                  >
                    Review
                  </button>
                )}
              </div>
            )}
          />
        </DataStateBoundary>
      </SectionCard>
      {canReadProviders && (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          isDisabled={status === 'pending'}
          onPageChange={(nextPage) => updateQuery({ page: String(nextPage) })}
        />
      )}
    </div>
  );
}
