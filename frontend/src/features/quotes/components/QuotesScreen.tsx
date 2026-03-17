'use client';

import { useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PageHeader } from '@/components/layout/PageHeader';
import { FilterBar } from '@/components/shared/FilterBar';
import { SectionCard } from '@/components/shared/SectionCard';
import { DataTable } from '@/components/shared/DataTable';
import { StatusChip } from '@/components/shared/StatusChip';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { PaginationControls } from '@/components/shared/PaginationControls';
import { useQuotesData } from '@/features/quotes/hooks/useQuotesData';
import { useQuoteMutations } from '@/features/quotes/hooks/useQuoteMutations';
import { QuoteRecord, quoteStatusMeta, QuoteStatus } from '@/features/quotes/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';

type TableQuote = QuoteRecord;

export function QuotesScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { can } = usePermissions();
  const canUpdate = can('quotes.update_own');
  const { updateQuote, isMutating } = useQuoteMutations();

  const pageParam = Number(searchParams.get('page') ?? '1');
  const statusParam = (searchParams.get('status') as QuoteStatus | 'all') ?? 'all';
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

  const { quotes, status, error, refresh, totalPages, page } = useQuotesData(listParams);

  const filteredQuotes = useMemo(() => {
    return quotes.filter((quote) => {
      const target = `${quote.id} ${quote.customer.name} ${quote.service}`.toLowerCase();
      return target.includes(search.trim().toLowerCase());
    });
  }, [quotes, search]);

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

  const handleUpdate = async (quoteId: string) => {
    const amount = window.prompt('Enter new amount (numeric):');
    if (!amount) return;
    const parsed = Number(amount);
    if (Number.isNaN(parsed)) {
      console.error('Invalid amount');
      return;
    }
    try {
      await updateQuote({ quoteId, amount: parsed });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quotes"
        description="Monitor quote velocity, follow-ups, and approvals."
      />

      <FilterBar
        searchPlaceholder="Search quotes or customers"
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
              ...Object.entries(quoteStatusMeta).map(([value, meta]) => ({
                label: meta.label,
                value,
              })),
            ],
            onChange: (val) => updateQuery({ status: val === 'all' ? null : val, page: '1' }),
          },
        ]}
      />

      <SectionCard title="Quote list" description="RBAC-aware quote pipeline.">
        <DataStateBoundary
          isLoading={status === 'pending'}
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
                  onClick={(event) => {
                    event.stopPropagation();
                    router.push(`/quotes/${quote.id}`);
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
                      handleUpdate(quote.id);
                    }}
                  >
                    Update
                  </button>
                )}
                <button className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-semibold text-white">Remind</button>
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
    </div>
  );
}
