import { apiDelay } from '@/lib/api/utils';
import { ApiClient } from '@/lib/api/types';
import { jobsMockData } from '@/features/jobs/data/mockJobs';
import { quotesMockData } from '@/features/quotes/data/mockQuotes';
import { providersMockData } from '@/features/providers/data/mockProviders';
import { servicesMockData } from '@/features/services/data/mockServices';
import { dashboardMockData, createEmptyDashboardData } from '@/features/dashboard/data/mockData';
import { DashboardData, DashboardMockMode } from '@/features/dashboard/types';

const simulateDashboard = async (mode: DashboardMockMode = 'ready'): Promise<DashboardData> => {
  if (mode === 'error') {
    throw new Error('Dashboard service temporarily unavailable');
  }

  if (mode === 'empty') {
    return apiDelay(createEmptyDashboardData());
  }

  return apiDelay(dashboardMockData);
};

export const mockApiClient: ApiClient = {
  jobs: {
    list: () => apiDelay(jobsMockData),
  },
  quotes: {
    list: () => apiDelay(quotesMockData),
  },
  providers: {
    list: () => apiDelay(providersMockData),
  },
  services: {
    list: () => apiDelay(servicesMockData),
    upsert: async (service) => {
      const next = servicesMockData.find((item) => item.id === service.id);
      if (next) {
        Object.assign(next, service);
        return apiDelay(next);
      }
      servicesMockData.push(service);
      return apiDelay(service);
    },
  },
  dashboard: {
    summary: (mode) => simulateDashboard(mode),
  },
};
