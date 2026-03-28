'use client';

import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { PaginationControls } from '@/components/shared/PaginationControls';
import { useJobsData } from '@/features/jobs/hooks/useJobsData';
import { useJobMutations } from '@/features/jobs/hooks/useJobMutations';
import { JobRecord, jobStatusMeta, JobStatusCode } from '@/features/jobs/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { AssignProviderDrawer } from '@/features/jobs/components/AssignProviderDrawer';
import { UpdateJobStatusDrawer } from '@/features/jobs/components/UpdateJobStatusDrawer';

type TableJob = JobRecord;

export function JobsScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { can } = usePermissions();
  const canAssign = can('jobs.assign');
  const canUpdate = can('jobs.update_status');
  const { assignProvider, updateStatus, isAssigning, isUpdatingStatus, isMutating } = useJobMutations();
  const [assignDrawerJob, setAssignDrawerJob] = useState<TableJob | null>(null);
  const [statusDrawerJob, setStatusDrawerJob] = useState<TableJob | null>(null);

  const pageParam = Number(searchParams.get('page') ?? '1');
  const statusParam = (searchParams.get('status') as JobStatusCode | 'all') ?? 'all';
  const [priorityFilter, setPriorityFilter] = useState<'all' | TableJob['priority']>('all');
  const [search, setSearch] = useState(searchParams.get('search') ?? '');

  const updateQuery = (nextParams: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(nextParams).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  const listParams = {
    page: pageParam,
    pageSize: 20,
    statuses: statusParam === 'all' ? undefined : [statusParam],
  };

  const { jobs, status, error, refresh, totalPages, page } = useJobsData(listParams);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesPriority = priorityFilter === 'all' || job.priority === priorityFilter;
      const target = `${job.id} ${job.reference} ${job.customer.name} ${job.location}`.toLowerCase();
      return matchesPriority && target.includes(search.trim().toLowerCase());
    });
  }, [jobs, priorityFilter, search]);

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
            <p className="text-sm text-slate-800">
              {row.original.scheduledFor || 'Awaiting schedule'}
            </p>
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
            <p className="text-xs text-slate-500">{row.original.assignedProvider.rating}</p>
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

  const handleAssignSubmit = async (providerId: string) => {
    if (!assignDrawerJob) return;
    await assignProvider({ jobId: assignDrawerJob.id, providerId });
    setAssignDrawerJob(null);
  };

  const handleStatusSubmit = async ({ status, note }: { status: JobStatusCode; note?: string }) => {
    if (!statusDrawerJob) return;
    await updateStatus({ jobId: statusDrawerJob.id, newStatus: status, note });
    setStatusDrawerJob(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Jobs"
        description="Track and manage every job with consistent tooling for admins and providers."
      />

      <FilterBar
        searchPlaceholder="Search jobs, customers, or locations"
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
              ...Object.entries(jobStatusMeta).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
            onChange: (val) => updateQuery({ status: val === 'all' ? null : val, page: '1' }),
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
          isLoading={status === 'pending'}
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
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(`/jobs/${job.id}`);
                  }}
                >
                  View
                </button>
                {canUpdate && (
                  <button
                    className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-brand-600 disabled:opacity-60"
                    disabled={isMutating}
                    onClick={(event) => {
                      event.stopPropagation();
                      setStatusDrawerJob(job);
                    }}
                  >
                    Update
                  </button>
                )}
                {canAssign && (
                  <button
                    className={`rounded-xl px-3 py-1 text-xs font-semibold text-white ${
                      job.status === 'cancelled'
                        ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                        : 'bg-slate-900'
                    } disabled:opacity-60`}
                    disabled={isMutating || job.status === 'cancelled'}
                    onClick={(event) => {
                      event.stopPropagation();
                      setAssignDrawerJob(job);
                    }}
                  >
                    Assign
                  </button>
                )}
              </div>
            )}
          />
        </DataStateBoundary>
      </SectionCard>

      <PaginationControls
        page={page}
        totalPages={totalPages}
        isDisabled={status === 'pending'}
        onPageChange={(nextPage) => updateQuery({ page: String(nextPage) })}
      />

      <AssignProviderDrawer
        open={Boolean(assignDrawerJob)}
        onClose={() => setAssignDrawerJob(null)}
        jobReference={assignDrawerJob?.reference ?? ''}
        onAssign={handleAssignSubmit}
        isSubmitting={isAssigning}
      />
      <UpdateJobStatusDrawer
        open={Boolean(statusDrawerJob)}
        onClose={() => setStatusDrawerJob(null)}
        currentStatus={statusDrawerJob?.status ?? 'request_received'}
        onSubmit={handleStatusSubmit}
        isSubmitting={isUpdatingStatus}
      />
    </div>
  );
}
