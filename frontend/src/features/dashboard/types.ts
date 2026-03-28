import { StatusTone } from '@/types/status';

export type Trend = {
  value: string;
  positive?: boolean;
};

export type KPIItem = {
  label: string;
  value: string;
  subtext?: string;
  trend?: Trend;
};

export type JobStatus = {
  label: string;
  tone?: StatusTone;
};

export type RecentJob = {
  id: string;
  service: string;
  provider: string;
  location: string;
  eta: string;
  value: string;
  status: JobStatus;
};

export type ProviderApproval = {
  id: string;
  name: string;
  trade: string;
  documents: string;
  submitted: string;
  status: JobStatus;
};

export type QuoteSummary = {
  totalRequests: number;
  outstandingQuotes: number;
  totalValue: string;
  approvedValue: string;
  conversionRate: string;
  recentQuotes: {
    id: string;
    customer: string;
    service: string;
    amount: string;
    status: JobStatus;
  }[];
};

export type JobsByStatus = {
  label: string;
  value: number;
  tone: StatusTone;
}[];

export type QuickAction = {
  id: string;
  label: string;
  description: string;
  action: string;
};

export type AdminDashboardData = {
  kpis: KPIItem[];
  recentJobs: RecentJob[];
  pendingApprovals: ProviderApproval[];
  quoteSummary: QuoteSummary;
  jobsByStatus: JobsByStatus;
  quickActions: QuickAction[];
};

export type ActiveJob = {
  id: string;
  title: string;
  customer: string;
  location: string;
  window: string;
  status: JobStatus;
};

export type PendingQuote = {
  id: string;
  customer: string;
  request: string;
  submitted: string;
  amount: string;
  status: JobStatus;
};

export type ScheduleBlock = {
  time: string;
  title: string;
  duration: string;
  status: JobStatus;
};

export type OnboardingStep = {
  label: string;
  completed: boolean;
};

export type OnboardingSummary = {
  completion: number;
  steps: OnboardingStep[];
};

export type EarningsSummary = {
  week: string;
  net: string;
  pending: string;
  platformFees: string;
};

export type ProviderDashboardData = {
  kpis: KPIItem[];
  activeJobs: ActiveJob[];
  pendingQuotes: PendingQuote[];
  schedule: ScheduleBlock[];
  onboarding: OnboardingSummary;
  earnings: EarningsSummary;
};

export type DashboardData = {
  admin: AdminDashboardData | null;
  provider: ProviderDashboardData | null;
};

export type JobStatusCode =
  | 'request_received'
  | 'matching'
  | 'quote_pending'
  | 'quote_submitted'
  | 'quote_accepted'
  | 'provider_assigned'
  | 'on_the_way'
  | 'arrived'
  | 'job_started'
  | 'paused'
  | 'completed'
  | 'cancelled';

export type StatusCountResponse = {
  status: JobStatusCode;
  count: number;
};

export type AdminDashboardSummaryResponse = {
  total_providers: number;
  active_providers: number;
  pending_provider_approvals: number;
  total_jobs: number;
  jobs_by_status: StatusCountResponse[];
  pending_quotes: number;
  recent_jobs: {
    id: string;
    customer_name: string;
    status: JobStatusCode;
    created_at: string;
  }[];
};

export type ProviderDashboardSummaryResponse = {
  assigned_jobs: number;
  active_jobs: number;
  pending_quotes: number;
  completed_jobs: number;
  onboarding_status: string | null;
  active_job_list: {
    id: string;
    title: string;
    customer: string;
    location: string;
    window: string;
    status: JobStatusCode;
  }[];
  schedule: {
    id: string;
    title: string;
    customer: string;
    location: string;
    window: string;
    status: JobStatusCode;
  }[];
};

export const createEmptyAdminDashboardData = (): AdminDashboardData => ({
  kpis: [],
  recentJobs: [],
  pendingApprovals: [],
  quoteSummary: {
    totalRequests: 0,
    outstandingQuotes: 0,
    totalValue: 'GBP 0',
    approvedValue: 'GBP 0',
    conversionRate: '0%',
    recentQuotes: [],
  },
  jobsByStatus: [],
  quickActions: [],
});

export const createEmptyProviderDashboardData = (): ProviderDashboardData => ({
  kpis: [],
  activeJobs: [],
  pendingQuotes: [],
  schedule: [],
  onboarding: { completion: 0, steps: [] },
  earnings: { week: '—', net: 'GBP 0', pending: 'GBP 0', platformFees: 'GBP 0' },
});
