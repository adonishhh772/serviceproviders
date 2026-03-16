'use client';

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { Service, ServiceStatus } from '@/features/services/types';

interface Props {
  open: boolean;
  onClose: () => void;
  initialService?: Service;
  onSubmit: (service: Service) => void | Promise<void>;
}

const defaultService: Service = {
  id: '',
  name: '',
  category: '',
  bookingMode: 'Instant Book',
  pricingMode: 'Hourly',
  duration: '',
  status: 'Active',
  lastUpdated: 'Draft',
};

export function ServiceFormDrawer({ open, onClose, initialService, onSubmit }: Props) {
  const [formState, setFormState] = useState<Service>(initialService ?? defaultService);

  useEffect(() => {
    setFormState(initialService ?? defaultService);
  }, [initialService, open]);

  const handleChange = (field: keyof Service, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleStatusChange = (value: ServiceStatus) => {
    setFormState((prev) => ({ ...prev, status: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Service = {
      ...formState,
      id: formState.id || `svc-${Math.random().toString(36).slice(2, 7)}`,
      lastUpdated: 'Just now',
    };
    await onSubmit(payload);
    onClose();
    setFormState(defaultService);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={initialService ? 'Edit service' : 'Add service'}
      description="This is a mock form for preview purposes."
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
          <input
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.category}
            onChange={(event) => handleChange('category', event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Booking mode
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.bookingMode}
            onChange={(event) => handleChange('bookingMode', event.target.value)}
          >
            <option>Instant Book</option>
            <option>Quote Required</option>
            <option>Guided Estimate</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Pricing mode
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.pricingMode}
            onChange={(event) => handleChange('pricingMode', event.target.value)}
          >
            <option>Hourly</option>
            <option>Fixed</option>
            <option>Subscription</option>
            <option>Project</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Duration
          <input
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.duration}
            onChange={(event) => handleChange('duration', event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Status
          <select
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.status}
            onChange={(event) => handleStatusChange(event.target.value as ServiceStatus)}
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
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white"
          >
            Save service
          </button>
        </div>
      </form>
    </Drawer>
  );
}
