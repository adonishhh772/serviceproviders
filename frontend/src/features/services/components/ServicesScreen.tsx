'use client';

import { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { FilterBar } from '@/components/shared/FilterBar';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { Service, serviceStatusMeta, ServiceStatus } from '@/features/services/types';
import { useServicesData } from '@/features/services/hooks/useServicesData';
import { ServiceFormDrawer } from '@/features/services/components/ServiceFormDrawer';

export function ServicesScreen() {
  const { services, canReadServices, canManageServices, upsertService, status, error, refresh } = useServicesData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ServiceStatus>('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | undefined>(undefined);

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesStatus = statusFilter === 'all' || service.status === statusFilter;
      const target = `${service.name} ${service.category} ${service.bookingMode}`.toLowerCase();
      const matchesSearch = target.includes(search.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [services, statusFilter, search]);

  const columns = useMemo<ColumnDef<Service>[]>(() => {
    return [
      {
        header: 'Service',
        accessorKey: 'name',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.original.name}</p>
            <p className="text-xs text-slate-500">{row.original.category}</p>
          </div>
        ),
      },
      {
        header: 'Booking mode',
        accessorKey: 'bookingMode',
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.bookingMode}</span>,
      },
      {
        header: 'Pricing mode',
        accessorKey: 'pricingMode',
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.pricingMode}</span>,
      },
      {
        header: 'Duration',
        accessorKey: 'duration',
        cell: ({ row }) => <span className="text-sm text-slate-700">{row.original.duration}</span>,
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const meta = serviceStatusMeta[row.original.status];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Last updated',
        accessorKey: 'lastUpdated',
        cell: ({ row }) => <span className="text-sm text-slate-500">{row.original.lastUpdated}</span>,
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

  const openDrawer = (service?: Service) => {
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
        onSearchChange={setSearch}
        filters={[
          {
            id: 'status',
            label: 'Status',
            value: statusFilter,
            options: [
              { label: 'All', value: 'all' },
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
            ],
            onChange: (val) => setStatusFilter(val as typeof statusFilter),
          },
        ]}
      />

      <SectionCard title="Service catalogue" description="Shared list powering admin + provider flows.">
        <DataStateBoundary
          isLoading={status === 'idle' || status === 'loading'}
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

      <ServiceFormDrawer
        open={drawerOpen}
        initialService={editingService}
        onClose={() => setDrawerOpen(false)}
        onSubmit={upsertService}
      />
    </div>
  );
}
