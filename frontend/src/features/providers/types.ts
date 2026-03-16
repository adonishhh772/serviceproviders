import { StatusTone } from '@/types/status';
import { TimelineEvent } from '@/types/timeline';

export type ProviderType = 'Company' | 'Sole Provider';

export type ProviderStatus = 'Active' | 'Paused' | 'Suspended';

export type OnboardingStatus = 'Verified' | 'Pending' | 'Action Required';

export const onboardingMeta: Record<OnboardingStatus, { label: string; tone: StatusTone }> = {
  Verified: { label: 'Verified', tone: 'success' },
  Pending: { label: 'Pending', tone: 'warning' },
  'Action Required': { label: 'Action Required', tone: 'danger' },
};

export const providerStatusMeta: Record<ProviderStatus, { label: string; tone: StatusTone }> = {
  Active: { label: 'Active', tone: 'success' },
  Paused: { label: 'Paused', tone: 'warning' },
  Suspended: { label: 'Suspended', tone: 'danger' },
};

export type ProviderService = {
  id: string;
  name: string;
  rate: string;
  bookingMode: string;
};

export type Provider = {
  id: string;
  name: string;
  trade: string;
  type: ProviderType;
  onboarding: OnboardingStatus;
  status: ProviderStatus;
  active: boolean;
  joined: string;
  rating: string;
  jobsCompleted: number;
  profile: {
    email: string;
    phone: string;
    address: string;
  };
  services: ProviderService[];
  serviceArea: string;
  availability: { day: string; value: string }[];
  verifications: { label: string; status: string }[];
  recentActivity: TimelineEvent[];
};
