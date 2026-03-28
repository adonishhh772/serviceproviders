'use client';

import { useEffect, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { ServiceCategoryUpsertInput, ServiceStatus } from '@/features/services/types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: ServiceCategoryUpsertInput) => Promise<void>;
  isSaving?: boolean;
}

type FormState = {
  name: string;
  slug: string;
  summary: string;
  status: ServiceStatus;
};

const defaultState: FormState = {
  name: '',
  slug: '',
  summary: '',
  status: 'Active',
};

export function ServiceCategoryFormDrawer({ open, onClose, onSubmit, isSaving }: Props) {
  const [formState, setFormState] = useState<FormState>(defaultState);

  useEffect(() => {
    if (!open) {
      setFormState(defaultState);
    }
  }, [open]);

  const handleChange = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: ServiceCategoryUpsertInput = {
      name: formState.name.trim(),
      slug: formState.slug.trim() || undefined,
      summary: formState.summary.trim() || undefined,
      isActive: formState.status === 'Active',
    };
    await onSubmit(payload);
    setFormState(defaultState);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Add service category"
      description="Group related services for easier discovery."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input
            required
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.name}
            onChange={(event) => handleChange('name', event.target.value)}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Slug (optional)
          <input
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.slug}
            onChange={(event) => handleChange('slug', event.target.value)}
            placeholder="auto-generated-if-empty"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Summary
          <textarea
            rows={3}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            value={formState.summary}
            onChange={(event) => handleChange('summary', event.target.value)}
            placeholder="Short blurb shown on the public site"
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
            disabled={isSaving || !formState.name.trim()}
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save category'}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
