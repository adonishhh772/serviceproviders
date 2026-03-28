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
import { cn } from '@/lib/utils/cn';
import { RefreshCw, Bell } from 'lucide-react';
import { useNotificationsFeed } from '@/features/notifications/hooks/useNotificationsFeed';
import { SlideOverNotifications } from '@/features/notifications/components/SlideOverNotifications';

type View = 'admin' | 'provider' | null;

export function DashboardScreen() {
  const { canSeeAdmin, canSeeProvider, admin, provider } = useDashboardData();
  const defaultView: View = canSeeAdmin ? 'admin' : canSeeProvider ? 'provider' : null;
  const [activeView, setActiveView] = useState<View>(defaultView);
  const { notifications, unreadCount, markAllRead, markAsRead } = useNotificationsFeed(10);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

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

  const activeState = activeView === 'admin' ? admin : provider;
  const activeData = activeState.data;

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

    if (activeState.isLoading) {
      return <LoadingState label="Syncing dashboard data..." />;
    }

    if (activeState.isError) {
      return (
        <ErrorState
          title="Dashboard unavailable"
          description={activeState.error?.message ?? 'We were unable to load the metrics.'}
          action={
            <button
              onClick={() => {
                admin.refetch();
                provider.refetch();
              }}
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-rose-600 shadow"
            >
              Retry
            </button>
          }
        />
      );
    }

    if (!activeView || !activeData) {
      return (
        <SectionCard>
          <EmptyState
            title="Choose a dashboard"
            description="Select a permitted role to continue."
          />
        </SectionCard>
      );
    }

    return activeView === 'admin' ? <AdminDashboard data={activeData} /> : <ProviderDashboard data={activeData} />;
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
            {(canSeeAdmin || canSeeProvider) && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    admin.refetch();
                    provider.refetch();
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:text-slate-900"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </button>
                <button
                  onClick={() => setNotificationsOpen(true)}
                  className="relative inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm hover:text-slate-900"
                  aria-label="View notifications"
                >
                  <Bell className="h-4 w-4" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        }
      />
      <SlideOverNotifications
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        markAllRead={markAllRead}
        markAsRead={markAsRead}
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
