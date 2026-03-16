import {
  AdminDashboardData,
  DashboardData,
  ProviderDashboardData,
} from '@/features/dashboard/types';

export const adminDashboardData: AdminDashboardData = {
  kpis: [
    { label: 'Active Jobs', value: '284', subtext: 'Today', trend: { value: '+12%', positive: true } },
    { label: 'Pending Quotes', value: '18', subtext: 'Awaiting review', trend: { value: '-3', positive: true } },
    { label: 'Active Providers', value: '1,247', subtext: 'Network', trend: { value: '+8%', positive: true } },
    { label: 'MTD Revenue', value: 'GBP 142,680', subtext: 'Month to date', trend: { value: '+24%', positive: true } },
  ],
  recentJobs: [
    {
      id: 'JB-5847',
      service: 'Plumbing Repair',
      provider: 'Mike Roberts',
      location: 'Manchester',
      eta: '2 hours',
      value: 'GBP 285',
      status: { label: 'In Progress', tone: 'info' },
    },
    {
      id: 'JB-5846',
      service: 'Electrical Install',
      provider: 'James Wilson',
      location: 'London',
      eta: 'Tomorrow',
      value: 'GBP 520',
      status: { label: 'Scheduled', tone: 'warning' },
    },
    {
      id: 'JB-5845',
      service: 'HVAC Service',
      provider: 'David Chen',
      location: 'Birmingham',
      eta: '—',
      value: 'GBP 380',
      status: { label: 'Completed', tone: 'success' },
    },
    {
      id: 'JB-5844',
      service: 'Emergency Leak',
      provider: 'Sarah Johnson',
      location: 'Liverpool',
      eta: '45 min',
      value: 'GBP 180',
      status: { label: 'Escalated', tone: 'danger' },
    },
  ],
  pendingApprovals: [
    {
      id: 'PR-3021',
      name: 'Nathan Clarke',
      trade: 'Gas Engineer',
      documents: 'Gas Safe cert, ID',
      submitted: '2 hours ago',
      status: { label: 'Awaiting review', tone: 'warning' },
    },
    {
      id: 'PR-2976',
      name: 'Ava Patel',
      trade: 'Electrical',
      documents: 'Insurance, DBS',
      submitted: '1 day ago',
      status: { label: 'Flagged', tone: 'danger' },
    },
  ],
  quoteSummary: {
    totalRequests: 42,
    outstandingQuotes: 7,
    totalValue: 'GBP 48,200',
    approvedValue: 'GBP 31,400',
    conversionRate: '62%',
    recentQuotes: [
      {
        id: 'QT-1024',
        customer: 'Emma Thompson',
        service: 'Kitchen Renovation',
        amount: 'GBP 4,850',
        status: { label: 'Submitted', tone: 'info' },
      },
      {
        id: 'QT-1023',
        customer: 'Robert Miles',
        service: 'Boiler Replacement',
        amount: 'GBP 2,180',
        status: { label: 'Approved', tone: 'success' },
      },
      {
        id: 'QT-1020',
        customer: 'Olivia Green',
        service: 'Bathroom Install',
        amount: 'GBP 6,420',
        status: { label: 'Awaiting reply', tone: 'warning' },
      },
    ],
  },
  jobsByStatus: [
    { label: 'In Progress', value: 84, tone: 'info' },
    { label: 'Scheduled', value: 126, tone: 'warning' },
    { label: 'Awaiting Dispatch', value: 52, tone: 'danger' },
    { label: 'Completed (24h)', value: 198, tone: 'success' },
  ],
  quickActions: [
    { id: 'new-job', label: 'Create job', description: 'Book a new customer request', action: 'New Job' },
    { id: 'verify', label: 'Verify provider', description: 'Complete compliance review', action: 'Open queue' },
    { id: 'payouts', label: 'Review payouts', description: 'Check upcoming transfers', action: 'View schedule' },
  ],
};

export const providerDashboardData: ProviderDashboardData = {
  kpis: [
    { label: 'New Jobs', value: '5', subtext: 'Booked today', trend: { value: '+2', positive: true } },
    { label: 'Active Today', value: '3', subtext: 'In progress', trend: { value: 'On track', positive: true } },
    { label: 'Pending Quotes', value: '7', subtext: 'Requires follow-up', trend: { value: '+1', positive: false } },
    { label: 'Week Earnings', value: 'GBP 1,250', subtext: 'Net', trend: { value: '+18%', positive: true } },
  ],
  activeJobs: [
    {
      id: 'JB-1024',
      title: 'Kitchen Socket Installation',
      customer: 'Sarah Mitchell',
      location: 'SW1A 1AA',
      window: '09:00 - 11:00',
      status: { label: 'En Route', tone: 'info' },
    },
    {
      id: 'JB-1025',
      title: 'Bathroom Light Repair',
      customer: 'James Wilson',
      location: 'W1F 0LZ',
      window: '13:30 - 15:00',
      status: { label: 'Scheduled', tone: 'warning' },
    },
  ],
  pendingQuotes: [
    {
      id: 'QT-2042',
      customer: 'Emma Davis',
      request: 'Outdoor security lighting',
      submitted: '2h ago',
      amount: 'GBP 1,250',
      status: { label: 'Awaiting customer', tone: 'warning' },
    },
    {
      id: 'QT-2040',
      customer: 'Liam Patel',
      request: 'Full rewiring assessment',
      submitted: '4h ago',
      amount: 'GBP 3,980',
      status: { label: 'Draft', tone: 'info' },
    },
  ],
  schedule: [
    { time: '09:00', title: 'Kitchen Socket Install', duration: '2h', status: { label: 'In Progress', tone: 'info' } },
    { time: '11:30', title: 'Survey / Estimates', duration: '1h', status: { label: 'Prep', tone: 'info' } },
    { time: '13:30', title: 'Bathroom Light Repair', duration: '1.5h', status: { label: 'Scheduled', tone: 'warning' } },
    { time: '16:00', title: 'Full Rewiring Assessment', duration: '2h', status: { label: 'Quote visit', tone: 'warning' } },
  ],
  onboarding: {
    completion: 85,
    steps: [
      { label: 'ID verification', completed: true },
      { label: 'Bank verification', completed: true },
      { label: 'Insurance uploaded', completed: false },
      { label: 'Trade references', completed: false },
    ],
  },
  earnings: {
    week: 'Week 12',
    net: 'GBP 3,195',
    pending: 'GBP 640',
    platformFees: 'GBP 145',
  },
};

export const dashboardMockData: DashboardData = {
  admin: adminDashboardData,
  provider: providerDashboardData,
};

export const createEmptyDashboardData = (): DashboardData => ({
  admin: {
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
  },
  provider: {
    kpis: [],
    activeJobs: [],
    pendingQuotes: [],
    schedule: [],
    onboarding: {
      completion: 0,
      steps: [],
    },
    earnings: {
      week: '—',
      net: 'GBP 0',
      pending: 'GBP 0',
      platformFees: 'GBP 0',
    },
  },
});
