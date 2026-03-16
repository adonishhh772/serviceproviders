'use client';

import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { ReactNode, useMemo } from 'react';
import { cn } from '@/lib/utils/cn';
import { EmptyState } from '@/components/shared/EmptyState';

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  rowActions?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
  dense?: boolean;
  emptyMessage?: {
    title: string;
    description?: string;
  };
}

export function DataTable<TData>({
  data,
  columns,
  rowActions,
  onRowClick,
  dense,
  emptyMessage,
}: DataTableProps<TData>) {
  const tableColumns = useMemo(() => {
    if (!rowActions) return columns;
    const actionColumn: ColumnDef<TData> = {
      id: '__actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex justify-end">
          <div onClick={(event) => event.stopPropagation()}>{rowActions(row.original)}</div>
        </div>
      ),
      enableSorting: false,
    };
    return [...columns, actionColumn];
  }, [columns, rowActions]);

  const table = useReactTable({
    data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (data.length === 0) {
    return (
      <EmptyState
        title={emptyMessage?.title ?? 'No records to show'}
        description={emptyMessage?.description}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
      <div className="overflow-x-auto">
        <table className={cn('min-w-full divide-y divide-slate-100 text-sm', dense && 'text-[13px]')}>
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3 text-left">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={cn('transition hover:bg-slate-50', onRowClick && 'cursor-pointer')}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3 align-top">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
