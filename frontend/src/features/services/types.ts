import { StatusTone } from '@/types/status';

export type ServiceStatus = 'Active' | 'Inactive';

export const serviceStatusMeta: Record<ServiceStatus, { label: string; tone: StatusTone }> = {
  Active: { label: 'Active', tone: 'success' },
  Inactive: { label: 'Inactive', tone: 'danger' },
};

export type Service = {
  id: string;
  name: string;
  category: string;
  bookingMode: string;
  pricingMode: string;
  duration: string;
  status: ServiceStatus;
  lastUpdated: string;
};
