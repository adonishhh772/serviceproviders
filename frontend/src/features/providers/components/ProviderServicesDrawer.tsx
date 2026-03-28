'use client';

import { useEffect, useMemo, useState } from 'react';
import { Drawer } from '@/components/shared/Drawer';
import { ServiceOption } from '@/features/services/hooks/useServiceOptions';
import { ProviderServiceAssignment, ProviderServiceAssignmentInput } from '@/features/providers/types';

interface Props {
  open: boolean;
  onClose: () => void;
  services: ServiceOption[];
  assignments: ProviderServiceAssignment[];
  onSubmit: (assignments: ProviderServiceAssignmentInput[]) => Promise<void>;
  isSaving?: boolean;
}

export function ProviderServicesDrawer({ open, onClose, services, assignments, onSubmit, isSaving }: Props) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (open) {
      setSelected(new Set(assignments.map((assignment) => assignment.serviceId)));
    }
  }, [open, assignments]);

  const filteredServices = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return services;
    return services.filter(
      (service) =>
        service.name.toLowerCase().includes(term) || service.categoryName.toLowerCase().includes(term),
    );
  }, [services, search]);

  const toggle = (serviceId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(serviceId)) {
        next.delete(serviceId);
      } else {
        next.add(serviceId);
      }
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const payload: ProviderServiceAssignmentInput[] = services
      .filter((service) => selected.has(service.id))
      .map((service) => {
        const existing = assignments.find((assignment) => assignment.serviceId === service.id);
        if (existing) {
          return {
            serviceId: existing.serviceId,
            isActive: existing.isActive,
            status: existing.status,
            customBasePrice: existing.customBasePrice,
            serviceRadiusKm: existing.serviceRadiusKm,
            notes: existing.notes,
          };
        }
        return {
          serviceId: service.id,
          isActive: true,
          status: 'active',
          customBasePrice: null,
          serviceRadiusKm: null,
          notes: null,
        };
      });
    await onSubmit(payload);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Manage provider services"
      description="Select the services this provider can fulfill."
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          Search services
          <input
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            placeholder="Search by name or category"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>

        <div className="max-h-80 space-y-2 overflow-auto rounded-2xl border border-slate-200 p-3">
          {filteredServices.map((service) => (
            <label
              key={service.id}
              className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-slate-50"
            >
              <div>
                <p className="font-semibold text-slate-900">{service.name}</p>
                <p className="text-xs text-slate-500">{service.categoryName}</p>
              </div>
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300"
                checked={selected.has(service.id)}
                onChange={() => toggle(service.id)}
              />
            </label>
          ))}
          {filteredServices.length === 0 && <p className="text-xs text-slate-500">No services match your search.</p>}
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
            disabled={isSaving}
            className="flex-1 rounded-xl bg-brand-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save assignments'}
          </button>
        </div>
      </form>
    </Drawer>
  );
}
