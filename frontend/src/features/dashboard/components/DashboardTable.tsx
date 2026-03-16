import { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export interface Column<T> {
  header: string;
  className?: string;
  render: (row: T) => ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  getKey: (row: T) => string;
  dense?: boolean;
}

export function DashboardTable<T>({ columns, data, getKey, dense }: Props<T>) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100">
      <div className="overflow-x-auto">
        <table className={cn('min-w-full divide-y divide-slate-100 text-sm', dense && 'text-[13px]')}>
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              {columns.map((column) => (
                <th key={column.header} className={cn('px-4 py-3 text-left', column.className)}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {data.map((row) => (
              <tr key={getKey(row)}>
                {columns.map((column) => (
                  <td key={column.header} className={cn('px-4 py-3 text-slate-600', column.className)}>
                    {column.render(row)}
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
