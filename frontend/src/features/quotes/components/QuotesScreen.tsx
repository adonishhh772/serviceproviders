'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { useQuotesData } from '@/features/quotes/hooks/useQuotesData';
import { Quote, quoteStatusMeta, QuoteStatus } from '@/features/quotes/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

type TableQuote = Quote;

export function QuotesScreen() {
  const router = useRouter();
  const { quotes, status, error, refresh } = useQuotesData();
  const { can } = usePermissions();
  const canUpdate = can('quotes.update_own');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');

  const filteredQuotes = useMemo(() => {
    return quotes.filter((quote) => {
      const matchesStatus = statusFilter === 'all' || quote.status === statusFilter;
      const target = `${quote.id} ${quote.customer.name} ${quote.service}`.toLowerCase();
      const matchesSearch = target.includes(search.trim().toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [quotes, search, statusFilter]);

  const columns = useMemo<ColumnDef<TableQuote>[]>(() => {
    return [
      {
        header: 'Quote ID',
        accessorKey: 'id',
        cell: ({ row }) => <span className="font-semibold text-slate-900">{row.original.id}</span>,
      },
      {
        header: 'Customer',
        accessorKey: 'customer',
        cell: ({ row }) => (
          <div>
            <p className="text-sm font-medium text-slate-900">{row.original.customer.name}</p>
            <p className="text-xs text-slate-500">{row.original.customer.location}</p>
          </div>
        ),
      },
      {
        header: 'Service',
        accessorKey: 'service',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.service}</p>
            <p className="text-xs text-slate-500">Job {row.original.jobId}</p>
          </div>
        ),
      },
      {
        header: 'Amount',
        accessorKey: 'amount',
        cell: ({ row }) => <span className="font-semibold text-slate-900">{row.original.amount}</span>,
      },
      {
        header: 'Expires',
        accessorKey: 'expiresOn',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.expiresOn}</p>
            <p className="text-xs text-slate-500">{row.original.duration}</p>
          </div>
        ),
      },
      {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }) => {
          const meta = quoteStatusMeta[row.original.status];
          return <StatusChip label={meta.label} tone={meta.tone} />;
        },
      },
      {
        header: 'Provider',
        accessorKey: 'provider',
        cell: ({ row }) => (
          <div>
            <p className="text-sm text-slate-800">{row.original.provider.name}</p>
            <p className="text-xs text-slate-500">Created {row.original.createdAt}</p>
          </div>
        ),
      },
    ];
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotes"
        description="Monitor quote velocity, follow-ups, and approvals."
      />

      <FilterBar
        searchPlaceholder="Search quotes or customers"
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            id: 'status',
            label: 'Status',
            value: statusFilter,
            options: [
              { label: 'All', value: 'all' },
              ...Object.entries(quoteStatusMeta).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
            onChange: (val) => setStatusFilter(val as typeof statusFilter),
          },
        ]}
      />

      <SectionCard title="Quote list" description="RBAC-aware quote pipeline.">
        <DataStateBoundary
          isLoading={status === 'idle' || status === 'loading'}
          error={error}
          isEmpty={filteredQuotes.length === 0}
          loadingLabel="Loading quotes..."
          emptyTitle="No quotes found"
          emptyDescription="Adjust filters to expand results."
          onRetry={refresh}
        >
          <DataTable
            data={filteredQuotes}
            columns={columns}
            dense
            onRowClick={(quote) => router.push(`/quotes/${quote.id}`)}
            rowActions={(quote) => (
              <div className="flex gap-2">
                <button
                  className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                  onClick={() => router.push(`/quotes/${quote.id}`)}
                >
                  View
                </button>
                {canUpdate && (
                  <button className="rounded-xl border border-slate-200 px-3 py-1 text-xs font-semibold text-brand-600">
                    Update
                  </button>
                )}
                <button className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                  Remind
                </button>
              </div>
            )}
          />
        </DataStateBoundary>
      </SectionCard>
    </div>
  );
}
