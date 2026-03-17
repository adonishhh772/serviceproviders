import { authenticatedRequest } from '@/lib/api/authenticatedRequest';
import { AdminDashboardSummaryResponse, ProviderDashboardSummaryResponse } from '@/features/dashboard/types';

export const dashboardApi = {
  getAdminSummary: () => authenticatedRequest<AdminDashboardSummaryResponse>('/dashboard/admin'),
  getProviderSummary: () => authenticatedRequest<ProviderDashboardSummaryResponse>('/dashboard/provider'),
};
