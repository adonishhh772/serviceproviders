'use client';

import { ServiceFilters } from '@/data/public/services';

type Props = {
  filters: ServiceFilters;
  categories: { id: string; name: string }[];
  onChange: (filters: ServiceFilters) => void;
};

const bookingModeOptions = [
  { value: 'all', label: 'All booking modes' },
  { value: 'instant', label: 'Instant book' },
  { value: 'guided', label: 'Guided estimate' },
  { value: 'quote', label: 'Quote required' },
];

export function ServicesFilterBar({ filters, categories, onChange }: Props) {
  function handleCategoryChange(value: string) {
    onChange({ ...filters, category: value as ServiceFilters['category'] });
  }

  function handleBookingModeChange(value: string) {
    onChange({ ...filters, bookingMode: value as ServiceFilters['bookingMode'] });
  }

  function toggleEmergency() {
    onChange({ ...filters, emergencyOnly: !filters.emergencyOnly });
  }

  return (
    <div className="flex flex-col gap-4 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm shadow-slate-900/5 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-col gap-4 md:flex-row">
        <label className="flex flex-1 flex-col text-sm font-medium text-slate-600">
          Category
          <select
            className="mt-2 h-12 rounded-full border border-slate-200 px-4 text-sm text-slate-900"
            value={filters.category}
            onChange={(event) => handleCategoryChange(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col text-sm font-medium text-slate-600">
          Booking mode
          <select
            className="mt-2 h-12 rounded-full border border-slate-200 px-4 text-sm text-slate-900"
            value={filters.bookingMode}
            onChange={(event) => handleBookingModeChange(event.target.value)}
          >
            {bookingModeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex w-full items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 md:w-auto md:justify-center">
        <span>Emergency only</span>
        <button
          type="button"
          onClick={toggleEmergency}
          aria-label="Toggle emergency only filter"
          aria-pressed={filters.emergencyOnly}
          className={`relative inline-flex h-8 w-14 items-center rounded-full transition ${
            filters.emergencyOnly ? 'bg-brand-600' : 'bg-slate-200'
          }`}
        >
          <span
            className={`inline-block h-6 w-6 rounded-full bg-white shadow transition ${
              filters.emergencyOnly ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
}
