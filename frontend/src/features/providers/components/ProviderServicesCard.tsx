'use client';

import { useMemo, useState } from 'react';
import { SectionCard } from '@/components/shared/SectionCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { DataStateBoundary } from '@/features/dashboard/components/DataStateBoundary';
import { StatusChip } from '@/components/shared/StatusChip';
import { serviceStatusMeta } from '@/features/services/types';
import { useProviderServices } from '@/features/providers/hooks/useProviderServices';
import { useServiceOptions } from '@/features/services/hooks/useServiceOptions';
import { ProviderServicesDrawer } from '@/features/providers/components/ProviderServicesDrawer';

interface Props {
  providerId: string;
  canManageAssignments: boolean;
}

export function ProviderServicesCard({ providerId, canManageAssignments }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { assignments, status, error, refresh, saveAssignments, isSaving, canManageProviders } = useProviderServices(
    providerId,
    canManageAssignments,
  );
  const { options, isLoading: optionsLoading, error: optionsError, canReadServices, refresh: refreshOptions } = useServiceOptions(
    canManageAssignments,
  );

  const serviceLookup = useMemo(() => new Map(options.map((option) => [option.id, option])), [options]);

  const enrichedAssignments = useMemo(
    () =>
      assignments.map((assignment) => ({
        ...assignment,
        serviceName: serviceLookup.get(assignment.serviceId)?.name ?? 'Unknown service',
        categoryName: serviceLookup.get(assignment.serviceId)?.categoryName ?? 'Uncategorized',
      })),
    [assignments, serviceLookup],
  );

  const canDisplay = canManageAssignments && canManageProviders && canReadServices;

  if (!canDisplay) {
    return (
      <SectionCard title="Services offered" description="Link catalogue items to this provider.">
        <EmptyState
          title="Insufficient permissions"
          description="You need provider write + services read permissions to manage assignments."
        />
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="Services offered"
      description="Connect this provider to catalogue entries."
      actions={
        <button
          onClick={() => setDrawerOpen(true)}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
        >
          Manage services
        </button>
      }
    >
      <DataStateBoundary
        isLoading={status === 'pending' || optionsLoading}
        error={error ?? optionsError}
        isEmpty={enrichedAssignments.length === 0}
        emptyTitle="No services connected"
        emptyDescription="Assign at least one service to make them available for jobs."
        onRetry={() => {
          refresh();
          refreshOptions();
        }}
      >
        <div className="rounded-2xl border border-slate-200">
          {enrichedAssignments.map((assignment) => {
            const meta = serviceStatusMeta[assignment.isActive ? 'Active' : 'Inactive'];
            return (
              <div key={assignment.id} className="flex items-center justify-between gap-6 border-b border-slate-100 px-5 py-4 last:border-b-0">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{assignment.serviceName}</p>
                  <p className="text-xs text-slate-500">{assignment.categoryName}</p>
                  {assignment.customBasePrice && (
                    <p className="mt-1 text-xs text-slate-500">Custom base price: GBP {assignment.customBasePrice}</p>
                  )}
                  {assignment.notes && <p className="mt-1 text-xs text-slate-500">Notes: {assignment.notes}</p>}
                </div>
                <StatusChip label={meta.label} tone={meta.tone} />
              </div>
            );
          })}
        </div>
      </DataStateBoundary>

      <ProviderServicesDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        services={options}
        assignments={assignments}
        onSubmit={async (payload) => {
          await saveAssignments(payload);
          await refresh();
        }}
        isSaving={isSaving}
      />
    </SectionCard>
  );
}
