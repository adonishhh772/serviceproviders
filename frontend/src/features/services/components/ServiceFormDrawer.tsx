'use client';

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import {
  BookingMode,
  PricingMode,
  ServiceCategory,
  ServiceRecord,
  ServiceStatus,
  ServiceUpsertInput,
  bookingModeMeta,
  pricingModeMeta,
} from '@/features/services/types';

interface Props {
  open: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  initialService?: ServiceRecord;
  onSubmit: (service: ServiceUpsertInput) => Promise<void>;
  isSaving?: boolean;
}

type ServiceFormState = {
  id?: string;
  name: string;
  categoryId: string;
  bookingMode: BookingMode;
  pricingMode: PricingMode;
  defaultDurationMinutes: string;
  minimumPrice: string;
  status: ServiceStatus;
};

const defaultState: ServiceFormState = {
  name: '',
  categoryId: '',
  bookingMode: 'guided_estimate',
  pricingMode: 'quote_based',
  defaultDurationMinutes: '',
  minimumPrice: '',
  status: 'Active',
};

export function ServiceFormDrawer({ open, onClose, categories, initialService, onSubmit, isSaving }: Props) {
  const [formState, setFormState] = useState<ServiceFormState>(defaultState);

  useEffect(() => {
    if (initialService) {
      setFormState({
        id: initialService.id,
        name: initialService.name,
        categoryId: initialService.categoryId,
        bookingMode: initialService.bookingMode,
        pricingMode: initialService.pricingMode,
        defaultDurationMinutes: initialService.defaultDurationMinutes?.toString() ?? '',
        minimumPrice: initialService.minimumPrice?.toString() ?? '',
        status: initialService.isActive ? 'Active' : 'Inactive',
      });
    } else {
      const fallbackCategory = categories[0]?.id ?? '';
      setFormState({ ...defaultState, categoryId: fallbackCategory });
    }
  }, [initialService, categories, open]);

  const handleChange = (field: keyof ServiceFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: ServiceUpsertInput = {
      id: formState.id,
      name: formState.name,
      categoryId: formState.categoryId,
      bookingMode: formState.bookingMode,
      pricingMode: formState.pricingMode,
      defaultDurationMinutes: formState.defaultDurationMinutes ? Number(formState.defaultDurationMinutes) : null,
      minimumPrice: formState.minimumPrice ? Number(formState.minimumPrice) : null,
      isActive: formState.status === 'Active',
    };
    await onSubmit(payload);
    setFormState(defaultState);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={initialService ? 'Edit service' : 'Add service'}
      description="Manage service metadata synced with the FastAPI backend."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Service name
          <input
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.name}
            onChange={(event) => handleChange('name', event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Category
          <select
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.categoryId}
            onChange={(event) => handleChange('categoryId', event.target.value)}
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Booking mode
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.bookingMode}
            onChange={(event) => handleChange('bookingMode', event.target.value as BookingMode)}
          >
            {Object.entries(bookingModeMeta).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Pricing mode
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.pricingMode}
            onChange={(event) => handleChange('pricingMode', event.target.value as PricingMode)}
          >
            {Object.entries(pricingModeMeta).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Duration (minutes)
          <input
            type="number"
            min={0}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.defaultDurationMinutes}
            onChange={(event) => handleChange('defaultDurationMinutes', event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Minimum price
          <input
            type="number"
            min={0}
            step="0.01"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.minimumPrice}
            onChange={(event) => handleChange('minimumPrice', event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Status
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.status}
            onChange={(event) => handleChange('status', event.target.value as ServiceStatus)}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </label>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-600"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || !formState.categoryId}
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save service'}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
