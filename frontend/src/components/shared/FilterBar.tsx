'use client';

import { ReactNode } from 'react';
import { Search } from 'lucide-react';

type FilterOption = {
  label: string;
  value: string;
};

export type FilterConfig = {
  id: string;
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
};

interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  actions?: ReactNode;
  children?: ReactNode;
}

export function FilterBar({
  searchPlaceholder = 'Search records',
  searchValue,
  onSearchChange,
  filters = [],
  actions,
  children,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-card">
      {onSearchChange && (
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
            placeholder={searchPlaceholder}
          />
        </div>
      )}

      {filters.map((filter) => (
        <label key={filter.id} className="text-xs font-semibold text-slate-500">
          {filter.label}
          <select
            className="ml-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}

      {children}

      {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
    </div>
  );
}
