import { DashboardData, DashboardMockMode } from '@/features/dashboard/types';
import { Job } from '@/features/jobs/types';
import { Provider } from '@/features/providers/types';
import { Quote } from '@/features/quotes/types';
import { Service } from '@/features/services/types';

export type ApiStatus = 'idle' | 'loading' | 'success' | 'error';

export interface JobsApi {
  list(): Promise<Job[]>;
}

export interface QuotesApi {
  list(): Promise<Quote[]>;
}

export interface ProvidersApi {
  list(): Promise<Provider[]>;
}

export interface ServicesApi {
  list(): Promise<Service[]>;
  upsert(service: Service): Promise<Service>;
}

export interface DashboardApi {
  summary(mode?: DashboardMockMode): Promise<DashboardData>;
}

export interface ApiClient {
  jobs: JobsApi;
  quotes: QuotesApi;
  providers: ProvidersApi;
  services: ServicesApi;
  dashboard: DashboardApi;
}
