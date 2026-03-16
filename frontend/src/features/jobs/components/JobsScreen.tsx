'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { useJobsData } from '@/features/jobs/hooks/useJobsData';
import { Job, jobStatusMeta, JobStatusCode } from '@/features/jobs/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

type TableJob = Job;

export function JobsScreen() {
  const router = useRouter();
  const { jobs, status, error, refresh } = useJobsData();
  const { can } = usePermissions();
  const canAssign = can('jobs.assign');
  const canUpdate = can('jobs.update_status');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | JobStatusCode>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Job['priority']>('all');

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || job.priority === priorityFilter;
      const searchTarget = `${job.id} ${job.reference} ${job.customer.name} ${job.location}`.toLowerCase();
      const matchesSearch = searchTarget.includes(search.trim().toLowerCase());
      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [jobs, priorityFilter, search, statusFilter]);

  const columns = useMemo<ColumnDef<TableJob>[]>(() => {
    return [
      {
        header: 'Job ID',
        accessorKey: 'id',
        cell: ({ row }) => <span className="font-semibold text-slate-900">{row.original.id}</span>,
      },
      {
        header: 'Customer',
        accessorKey: 'customer',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-medium text-slate-900">{row.original.customer.name}</p>
            <p className="text-xs text-slate-500">{row.original.location}</p>
          </div>
        ),
      },
      {
        header: 'Service',
        accessorKey: 'service',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.service.name}</p>
            <p className="text-xs text-slate-500">{row.original.service.category}</p>
          </div>
        ),
      },
      {
        header: 'Schedule',
        accessorKey: 'scheduledFor',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.scheduledFor}</p>
            <p className="text-xs text-slate-500">{row.original.eta ? `ETA ${row.original.eta}` : row.original.duration}</p>
          </div>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const meta = jobStatusMeta[row.original.status];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Provider',
        accessorKey: 'assignedProvider',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.assignedProvider.name}</p>
            <p className="text-xs text-slate-500">Rating {row.original.assignedProvider.rating}</p>
          </div>
        ),
      },
      {
        header: 'Value',
        accessorKey: 'value',
        cell: ({ row }) => <span className="font-semibold text-slate-900">{row.original.value}</span>,
      },
    ];
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Jobs"
        description="Track and manage every job with consistent tooling for admins and providers."
      />

      <FilterBar
        searchPlaceholder="Search jobs, customers, or locations"
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            id: 'status',
            label: 'Status',
            value: statusFilter,
            options: [
              { label: 'All', value: 'all' },
              ...Object.entries(jobStatusMeta).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
            onChange: (val) => setStatusFilter(val as typeof statusFilter),
          },
          {
            id: 'priority',
            label: 'Priority',
            value: priorityFilter,
            options: [
              { label: 'All', value: 'all' },
              { label: 'High', value: 'High' },
              { label: 'Normal', value: 'Normal' },
              { label: 'Low', value: 'Low' },
            ],
            onChange: (val) => setPriorityFilter(val as typeof priorityFilter),
          },
        ]}
      />

      <SectionCard title="Job list" description="Unified list shared by admins and providers with RBAC filters.">
        <DataStateBoundary
          isLoading={status === 'idle' || status === 'loading'}
          error={error}
          isEmpty={filteredJobs.length === 0}
          loadingLabel="Loading jobs..."
          emptyTitle="No jobs match your filters"
          emptyDescription="Try updating filters or check back later."
          onRetry={refresh}
        >
          <DataTable
            data={filteredJobs}
            columns={columns}
            dense
            onRowClick={(job) => router.push(`/jobs/${job.id}`)}
            rowActions={(job) => (
              <div className="flex gap-2">
                <button
                  className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                  onClick={() => router.push(`/jobs/${job.id}`)}
                >
                  View
                </button>
                {canUpdate && (
                  <button className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-brand-600">
                    Update
                  </button>
                )}
                {canAssign && (
                  <button className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                    Assign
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
