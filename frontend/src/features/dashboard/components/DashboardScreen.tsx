'use client';

import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { SectionCard } from '@/components/shared/SectionCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { LoadingState } from '@/components/shared/LoadingState';
import { ErrorState } from '@/components/shared/ErrorState';
import { AdminDashboard } from '@/features/dashboard/components/AdminDashboard';
import { ProviderDashboard } from '@/features/dashboard/components/ProviderDashboard';
import { useDashboardData } from '@/features/dashboard/hooks/useDashboardData';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { DashboardMockMode } from '@/features/dashboard/types';
import { cn } from '@/lib/utils/cn';
import { RefreshCw } from 'lucide-react';

type View = 'admin' | 'provider' | null;

export function DashboardScreen() {
  const { data, status, mode, setMode, refresh, error } = useDashboardData();
  const { can } = usePermissions();
  const canSeeAdmin = can('dashboard.read_admin');
  const canSeeProvider = can('dashboard.read_provider');
  const defaultView: View = canSeeAdmin ? 'admin' : canSeeProvider ? 'provider' : null;
  const [activeView, setActiveView] = useState<View>(defaultView);

  useEffect(() => {
    setActiveView((current) => {
      if (current === 'admin' && canSeeAdmin) return current;
      if (current === 'provider' && canSeeProvider) return current;
      return defaultView;
    });
  }, [defaultView, canSeeAdmin, canSeeProvider]);

  const availableViews = useMemo(
    () =>
      [
        { label: 'Admin dashboard', value: 'admin' as const, enabled: canSeeAdmin },
        { label: 'Provider dashboard', value: 'provider' as const, enabled: canSeeProvider },
      ].filter((item) => item.enabled),
    [canSeeAdmin, canSeeProvider],
  );

  const renderDashboard = () => {
    if (!canSeeAdmin && !canSeeProvider) {
      return (
        <SectionCard title="Access required">
          <EmptyState
            title="Dashboard access restricted"
            description="Ask an administrator to grant dashboard permissions for your role."
          />
        </SectionCard>
      );
    }

    if (status === 'loading') {
      return <LoadingState label="Syncing dashboard data..." />;
    }

    if (status === 'error') {
      return (
        <ErrorState
          title="Dashboard unavailable"
          description={error ?? 'We were unable to load the metrics preview.'}
          action={
            <button
              onClick={() => setMode('ready')}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow"
            >
              Retry
            </button>
          }
        />
      );
    }

    if (!data || !activeView) {
      return (
        <SectionCard>
          <EmptyState
            title="Choose a dashboard"
            description="Select a permitted role to continue."
          />
        </SectionCard>
      );
    }

    return activeView === 'admin' ? (
      <AdminDashboard data={data.admin} />
    ) : (
      <ProviderDashboard data={data.provider} />
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Monitor the network in real-time with role-aware insights."
        actions={
          <div className="flex flex-col gap-2 md:flex-row md:items-center">
            {availableViews.length > 1 && (
              <ToggleGroup
                options={availableViews.map((item) => ({ label: item.label, value: item.value }))}
                value={activeView}
                onChange={(next) => setActiveView(next as View)}
              />
            )}
            <PreviewStateControl mode={mode} onSelect={setMode} onRefresh={refresh} />
          </div>
        }
      />
      {renderDashboard()}
    </div>
  );
}

function ToggleGroup({
  value,
  options,
  onChange,
}: {
  value: string | null;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 text-xs font-semibold text-slate-600 shadow-sm">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-full px-3 py-1 transition',
              active ? 'bg-slate-900 text-white shadow' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function PreviewStateControl({
  mode,
  onSelect,
  onRefresh,
}: {
  mode: DashboardMockMode;
  onSelect: (mode: DashboardMockMode) => void;
  onRefresh: () => void;
}) {
  const options: { label: string; value: DashboardMockMode }[] = [
    { label: 'Live', value: 'ready' },
    { label: 'Loading', value: 'loading' },
    { label: 'Error', value: 'error' },
    { label: 'Empty', value: 'empty' },
  ];

  return (
    <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs shadow-sm">
      <span className="text-slate-500">Preview state:</span>
      {options.map((option) => {
        const active = option.value === mode;
        return (
          <button
            key={option.value}
            onClick={() => onSelect(option.value)}
            className={cn(
              'rounded-full px-2 py-0.5 font-semibold transition',
              active ? 'bg-brand-600 text-white' : 'text-slate-600 hover:text-slate-900',
            )}
          >
            {option.label}
          </button>
        );
      })}
      <button
        onClick={onRefresh}
        className="rounded-full p-1 text-slate-500 transition hover:text-slate-900"
        title="Refresh data"
      >
        <RefreshCw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
