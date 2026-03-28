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
import { servicesApi } from '@/features/services/api/servicesApi';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';

interface Props {
  open: boolean;
  onClose: () => void;
  categories: ServiceCategory[];
  initialService?: ServiceRecord;
  onSubmit: (service: ServiceUpsertInput) => Promise<void>;
  isSaving?: boolean;
  onDelete?: (serviceId: string) => Promise<void>;
  isDeleting?: boolean;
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

type PricingTierFormState = {
  key: string;
  label: string;
  amount: string;
  description: string;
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

export function ServiceFormDrawer({
  open,
  onClose,
  categories,
  initialService,
  onSubmit,
  isSaving,
  onDelete,
  isDeleting,
}: Props) {
  const [formState, setFormState] = useState<ServiceFormState>(defaultState);
  const [coverageInput, setCoverageInput] = useState('');
  const [pricingTiers, setPricingTiers] = useState<PricingTierFormState[]>([{ key: 'tier-0', label: '', amount: '', description: '' }]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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
      loadServiceAddons(initialService.id);
    } else {
      const fallbackCategory = categories[0]?.id ?? '';
      setFormState({ ...defaultState, categoryId: fallbackCategory });
      setCoverageInput('');
      setPricingTiers([{ key: 'tier-0', label: '', amount: '', description: '' }]);
    }
  }, [initialService, categories, open]);

  const loadServiceAddons = async (serviceId: string) => {
    setIsLoadingDetails(true);
    try {
      const [coverage, tiers] = await Promise.all([servicesApi.getCoverage(serviceId), servicesApi.getPricingTiers(serviceId)]);
      setCoverageInput(coverage.map((item) => item.postcode_outward).join('\n'));
      if (tiers.length > 0) {
        setPricingTiers(
          tiers
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((tier, index) => ({
              key: tier.id ?? `tier-${index}`,
              label: tier.label,
              amount: tier.amount ?? '',
              description: tier.description ?? '',
            })),
        );
      } else {
        setPricingTiers([{ key: 'tier-0', label: '', amount: '', description: '' }]);
      }
    } catch (error) {
      console.error('Unable to load service coverage/pricing', error);
      setPricingTiers([{ key: 'tier-0', label: '', amount: '', description: '' }]);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleChange = (field: keyof ServiceFormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const coverageOutwards = parseCoverageInput(coverageInput);
    const pricingInput = pricingTiers
      .map((tier, index) => ({
        label: tier.label.trim(),
        amount: tier.amount.trim(),
        description: tier.description.trim(),
        sortOrder: index,
      }))
      .filter((tier) => tier.label);

    const payload: ServiceUpsertInput = {
      id: formState.id,
      name: formState.name,
      categoryId: formState.categoryId,
      bookingMode: formState.bookingMode,
      pricingMode: formState.pricingMode,
      defaultDurationMinutes: formState.defaultDurationMinutes ? Number(formState.defaultDurationMinutes) : null,
      minimumPrice: formState.minimumPrice ? Number(formState.minimumPrice) : null,
      isActive: formState.status === 'Active',
      coverageOutwards,
      pricingTiers: pricingInput,
    };
    await onSubmit(payload);
    setFormState(defaultState);
    setCoverageInput('');
    setPricingTiers([{ key: 'tier-0', label: '', amount: '', description: '' }]);
  };

  const handlePricingChange = (key: string, field: keyof PricingTierFormState, value: string) => {
    setPricingTiers((prev) => prev.map((tier) => (tier.key === key ? { ...tier, [field]: value } : tier)));
  };

  const addPricingTier = () => {
    setPricingTiers((prev) => [...prev, { key: `tier-${prev.length}`, label: '', amount: '', description: '' }]);
  };

  const removePricingTier = (key: string) => {
    setPricingTiers((prev) => (prev.length === 1 ? prev : prev.filter((tier) => tier.key !== key)));
  };

  const disableSubmit = isSaving || isLoadingDetails || !formState.categoryId;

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

        <label className="block text-sm font-medium text-slate-700">
          Postcode coverage
          <textarea
            rows={4}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="One postcode or outward code per line"
            value={coverageInput}
            onChange={(event) => setCoverageInput(event.target.value)}
          />
          <span className="mt-1 block text-xs text-slate-500">
            Customers can only discover this service if their search matches these outward codes.
          </span>
        </label>

        <div>
          <p className="text-sm font-medium text-slate-700">Pricing tiers</p>
          <p className="text-xs text-slate-500">Optional rows seen on the public service page.</p>
          <div className="mt-3 space-y-3">
            {pricingTiers.map((tier, index) => (
              <div key={tier.key} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">Tier {index + 1}</p>
                  {pricingTiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePricingTier(tier.key)}
                      className="text-xs font-semibold text-rose-600"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Label
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    value={tier.label}
                    onChange={(event) => handlePricingChange(tier.key, 'label', event.target.value)}
                    placeholder="e.g. Standard clean"
                  />
                </label>

                <label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Amount
                  <input
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    value={tier.amount}
                    onChange={(event) => handlePricingChange(tier.key, 'amount', event.target.value)}
                    placeholder="From £100"
                  />
                </label>

                <label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                  <textarea
                    rows={2}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    value={tier.description}
                    onChange={(event) => handlePricingChange(tier.key, 'description', event.target.value)}
                    placeholder="Add supporting details shown in the public view."
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addPricingTier}
            className="mt-3 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Add pricing tier
          </button>
        </div>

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
            disabled={disableSubmit}
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving || isLoadingDetails ? 'Saving...' : 'Save service'}
          </button>
        </div>
        {initialService && onDelete && (
          <button
            type="button"
            disabled={isDeleting}
            onClick={() => setConfirmingDelete(true)}
            className="mt-2 w-full rounded-xl border border-rose-200 py-2 text-sm font-semibold text-rose-600 disabled:opacity-60"
          >
            {isDeleting ? 'Deleting...' : 'Delete service'}
          </button>
        )}
      </form>
      <ConfirmDialog
        open={confirmingDelete}
        title="Delete service"
        description="This removes the service from the catalogue and disconnects any provider assignments. This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={async () => {
          if (!initialService?.id || !onDelete) return;
          await onDelete(initialService.id);
          setConfirmingDelete(false);
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Drawer>
  );
}

const parseCoverageInput = (value: string): string[] => {
  const seen = new Set<string>();
  const outwardCodes: string[] = [];
  value
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const normalized = normalizeOutwardCode(entry);
      if (normalized && !seen.has(normalized)) {
        seen.add(normalized);
        outwardCodes.push(normalized);
      }
    });
  return outwardCodes;
};

const normalizeOutwardCode = (value: string): string | null => {
  const clean = value.replace(/\s+/g, '').toUpperCase();
  if (!clean) return null;
  const tail = clean.slice(-3);
  const isFullPostcode = tail.length === 3 && /^\d[A-Z]{2}$/.test(tail);
  if (clean.length > 4 && isFullPostcode) {
    return clean.slice(0, -3);
  }
  return clean;
};
