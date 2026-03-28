'use client';

import { useMemo } from 'react';
import { UseQueryResult, useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/features/dashboard/api/dashboardApi';
import {
  AdminDashboardData,
  AdminDashboardSummaryResponse,
  JobStatusCode,
  ProviderDashboardData,
  ProviderDashboardSummaryResponse,
} from '@/features/dashboard/types';
import { usePermissions } from '@/features/rbac/hooks/usePermissions';
import { StatusTone } from '@/types/status';

type QueryState<T> = {
  data: T | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
};

const emptyQueryState = <T>(): QueryState<T> => ({
  data: null,
  isLoading: false,
  isError: false,
  error: null,
  refetch: () => {},
});

const jobStatusMeta: Record<JobStatusCode, { label: string; tone: StatusTone }> = {
  request_received: { label: 'Request received', tone: 'info' },
  matching: { label: 'Matching', tone: 'info' },
  quote_pending: { label: 'Quote pending', tone: 'warning' },
  quote_submitted: { label: 'Quote submitted', tone: 'info' },
  quote_accepted: { label: 'Quote accepted', tone: 'success' },
  provider_assigned: { label: 'Provider assigned', tone: 'info' },
  on_the_way: { label: 'On the way', tone: 'info' },
  arrived: { label: 'Arrived', tone: 'info' },
  job_started: { label: 'Job started', tone: 'info' },
  paused: { label: 'Paused', tone: 'warning' },
  completed: { label: 'Completed', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

const formatNumber = (value: number) => new Intl.NumberFormat('en-GB').format(value);
const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

const mapAdminSummary = (payload: AdminDashboardSummaryResponse): AdminDashboardData => {
  const kpis = [
    { label: 'Total providers', value: formatNumber(payload.total_providers) },
    { label: 'Active providers', value: formatNumber(payload.active_providers) },
    { label: 'Pending approvals', value: formatNumber(payload.pending_provider_approvals) },
    { label: 'Open jobs', value: formatNumber(payload.total_jobs) },
  ];

  const jobsByStatus = payload.jobs_by_status.map((item) => {
    const meta = jobStatusMeta[item.status] ?? { label: item.status, tone: 'default' as StatusTone };
    return { label: meta.label, value: item.count, tone: meta.tone };
  });

  const recentJobs = payload.recent_jobs.map((job) => {
    const statusMeta = jobStatusMeta[job.status] ?? { label: job.status, tone: 'default' as StatusTone };
    return {
      id: job.id,
      service: job.customer_name,
      provider: '—',
      location: formatDateTime(job.created_at),
      eta: 'Created',
      value: '—',
      status: statusMeta,
    };
  });

  return {
    kpis,
    recentJobs,
    pendingApprovals: [],
    quoteSummary: {
      totalRequests: payload.pending_quotes,
      outstandingQuotes: payload.pending_quotes,
      totalValue: 'GBP 0',
      approvedValue: 'GBP 0',
      conversionRate: '0%',
      recentQuotes: [],
    },
    jobsByStatus,
    quickActions: [],
  };
};

const mapProviderSummary = (payload: ProviderDashboardSummaryResponse): ProviderDashboardData => {
  const kpis = [
    { label: 'Assigned jobs', value: formatNumber(payload.assigned_jobs) },
    { label: 'Active jobs', value: formatNumber(payload.active_jobs) },
    { label: 'Completed jobs', value: formatNumber(payload.completed_jobs) },
    { label: 'Pending quotes', value: formatNumber(payload.pending_quotes) },
  ];

  const onboardingStatus = (payload.onboarding_status ?? 'pending_review').replace(/_/g, ' ');
  const onboardingCompletion = payload.onboarding_status === 'approved' ? 100 : 40;
  const activeJobs = (payload.active_job_list ?? []).map((job) => {
    const statusMeta = jobStatusMeta[job.status] ?? { label: job.status, tone: 'default' as StatusTone };
    return {
      id: job.id,
      title: job.title,
      customer: job.customer,
      location: job.location,
      window: job.window,
      status: statusMeta,
    };
  });

  const schedule = (payload.schedule ?? []).map((block) => {
    const statusMeta = jobStatusMeta[block.status] ?? { label: block.status, tone: 'default' as StatusTone };
    return {
      time: block.window,
      title: block.title,
      duration: block.location,
      status: statusMeta,
    };
  });

  return {
    kpis,
    activeJobs,
    pendingQuotes: [],
    schedule,
    onboarding: {
      completion: onboardingCompletion,
      steps: [{ label: onboardingStatus, completed: payload.onboarding_status === 'approved' }],
    },
    earnings: { week: '—', net: 'GBP 0', pending: 'GBP 0', platformFees: 'GBP 0' },
  };
};

const mapQueryToState = <TResponse, TMapped>(
  query: UseQueryResult<TResponse, Error>,
  mapFn: (data: TResponse) => TMapped,
): QueryState<TMapped> => ({
  data: query.data ? mapFn(query.data) : null,
  isLoading: query.isLoading,
  isError: query.isError,
  error: query.error ?? null,
  refetch: () => void query.refetch(),
});

export function useDashboardData(): {
  canSeeAdmin: boolean;
  canSeeProvider: boolean;
  admin: QueryState<AdminDashboardData>;
  provider: QueryState<ProviderDashboardData>;
} {
  const { can } = usePermissions();
  const canSeeAdmin = can('dashboard.read_admin');
  const canSeeProvider = can('dashboard.read_provider');

  const adminQuery = useQuery({
    queryKey: ['dashboard', 'admin'],
    queryFn: dashboardApi.getAdminSummary,
    enabled: canSeeAdmin,
  });

  const providerQuery = useQuery({
    queryKey: ['dashboard', 'provider'],
    queryFn: dashboardApi.getProviderSummary,
    enabled: canSeeProvider,
  });

  const adminState = canSeeAdmin
    ? mapQueryToState(adminQuery, mapAdminSummary)
    : emptyQueryState<AdminDashboardData>();

  const providerState = canSeeProvider
    ? mapQueryToState(providerQuery, mapProviderSummary)
    : emptyQueryState<ProviderDashboardData>();

  return useMemo(
    () => ({
      canSeeAdmin,
      canSeeProvider,
      admin: adminState,
      provider: providerState,
    }),
    [adminState, providerState, canSeeAdmin, canSeeProvider],
  );
}
