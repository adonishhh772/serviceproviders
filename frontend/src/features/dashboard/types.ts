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
  admin: AdminDashboardData;
  provider: ProviderDashboardData;
};

export type DashboardStatus = 'loading' | 'ready' | 'error';

export type DashboardMockMode = 'ready' | 'loading' | 'error' | 'empty';
