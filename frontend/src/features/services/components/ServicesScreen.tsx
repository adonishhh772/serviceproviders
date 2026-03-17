'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { EmptyState } from '@/components/shared/EmptyState';
import { PaginationControls } from '@/components/shared/PaginationControls';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import {
  ServiceRecord,
  ServiceStatus,
  bookingModeMeta,
  pricingModeMeta,
  serviceStatusMeta,
} from '@/features/services/types';
import { useServicesData } from '@/features/services/hooks/useServicesData';
import { ServiceFormDrawer } from '@/features/services/components/ServiceFormDrawer';

const formatFullDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(value));

export function ServicesScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const pageParam = Number(searchParams.get('page') ?? '1');
  const statusParam = (searchParams.get('status') as 'all' | ServiceStatus) ?? 'all';
  const categoryParam = searchParams.get('category') ?? 'all';
  const searchParam = searchParams.get('search') ?? '';
  const [search, setSearch] = useState(searchParam);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRecord | undefined>(undefined);

  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  const updateQuery = (nextParams: Record<string, string | null>) => {
    const copy = new URLSearchParams(searchParams.toString());
    Object.entries(nextParams).forEach(([key, value]) => {
      if (!value) {
        copy.delete(key);
      } else {
        copy.set(key, value);
      }
    });
    const queryString = copy.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const filters = {
    page: pageParam,
    pageSize: 20,
    categoryId: categoryParam === 'all' ? undefined : categoryParam,
    isActive: statusParam === 'all' ? undefined : statusParam === 'Active',
  };

  const { services, canReadServices, canManageServices, upsertService, status, error, refresh, categories, totalPages, page, isSaving } =
    useServicesData(filters);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) => {
      const target = `${service.name} ${service.categoryName} ${service.bookingMode}`.toLowerCase();
      return target.includes(term);
    });
  }, [services, search]);

  const columns = useMemo<ColumnDef<ServiceRecord>[]>(() => {
    return [
      {
        header: 'Service',
        accessorKey: 'name',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.original.name}</p>
            <p className="text-xs text-slate-500">{row.original.categoryName}</p>
          </div>
        ),
      },
      {
        header: 'Booking mode',
        accessorKey: 'bookingMode',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">{bookingModeMeta[row.original.bookingMode].label}</span>
        ),
      },
      {
        header: 'Pricing mode',
        accessorKey: 'pricingMode',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">{pricingModeMeta[row.original.pricingMode].label}</span>
        ),
      },
      {
        header: 'Duration',
        accessorKey: 'defaultDurationMinutes',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">
            {row.original.defaultDurationMinutes ? `${row.original.defaultDurationMinutes} min` : '—'}
          </span>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'isActive',
        cell: ({ row }) => {
          const meta = serviceStatusMeta[row.original.isActive ? 'Active' : 'Inactive'];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Last updated',
        accessorKey: 'updatedAt',
        cell: ({ row }) => <span className="text-sm text-slate-500">{formatFullDate(row.original.updatedAt)}</span>,
      },
    ];
  }, []);

  if (!canReadServices) {
    return (
      <SectionCard title="Access restricted">
        <EmptyState
          title="Services catalogue is admin-only"
          description="You need service management permissions to view this page."
        />
      </SectionCard>
    );
  }

  const openDrawer = (service?: ServiceRecord) => {
    setEditingService(service);
    setDrawerOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description="Configure catalogue, booking modes, and pricing that power the network."
        actions={
          canManageServices && (
            <button
              onClick={() => openDrawer()}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add service
            </button>
          )
        }
      />

      <FilterBar
        searchPlaceholder="Search services"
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
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ],
            onChange: (val) => updateQuery({ status: val === 'all' ? null : val, page: '1' }),
          },
          {
            id: 'category',
            label: 'Category',
            value: categoryParam,
            options: [
              { label: 'All categories', value: 'all' },
              ...categories.map((category) => ({ label: category.name, value: category.id })),
            ],
            onChange: (val) => updateQuery({ category: val === 'all' ? null : val, page: '1' }),
          },
        ]}
      />

      <SectionCard title="Service catalogue" description="Shared list powering admin + provider flows.">
        <DataStateBoundary
          isLoading={status === 'pending'}
          error={error}
          isEmpty={filteredServices.length === 0}
          loadingLabel="Loading services..."
          emptyTitle="No services"
          emptyDescription="Add a service to get started."
          onRetry={refresh}
        >
          <DataTable
            data={filteredServices}
            columns={columns}
            dense
            rowActions={
              canManageServices
                ? (service) => (
                    <button
                      className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                      onClick={() => openDrawer(service)}
                    >
                      Edit
                    </button>
                  )
                : undefined
            }
          />
        </DataStateBoundary>
      </SectionCard>

      <PaginationControls
        page={page}
        totalPages={totalPages}
        isDisabled={status === 'pending'}
        onPageChange={(nextPage) => updateQuery({ page: String(nextPage) })}
      />

      <ServiceFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingService(undefined);
        }}
        categories={categories}
        initialService={editingService}
        onSubmit={async (values) => {
          await upsertService(values);
          await refresh();
          setDrawerOpen(false);
        }}
        isSaving={isSaving}
      />
    </div>
  );
}
