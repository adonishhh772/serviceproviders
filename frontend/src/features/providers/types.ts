import { StatusTone } from '@/types/status';

export type ProviderType = 'company' | 'sole_provider';

export const providerTypeMeta: Record<ProviderType, { label: string }> = {
  company: { label: 'Company' },
  sole_provider: { label: 'Sole Provider' },
};

export type OnboardingStatus = 'pending_review' | 'approved' | 'rejected' | 'suspended';

export const onboardingMeta: Record<OnboardingStatus, { label: string; tone: StatusTone }> = {
  pending_review: { label: 'Pending review', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  suspended: { label: 'Suspended', tone: 'danger' },
};

export type ProviderOperationalStatus = 'active' | 'inactive';

export const providerStatusMeta: Record<ProviderOperationalStatus, { label: string; tone: StatusTone }> = {
  active: { label: 'Active', tone: 'success' },
  inactive: { label: 'Inactive', tone: 'warning' },
};

export type ProviderProfileResponse = {
  id: string;
  user_id: string;
  provider_type: ProviderType;
  company_name: string | null;
  display_name: string;
  phone: string | null;
  onboarding_status: OnboardingStatus;
  bio: string | null;
  service_radius_km: number | null;
  base_postcode: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProviderProfile = {
  id: string;
  userId: string;
  providerType: ProviderType;
  companyName: string | null;
  displayName: string;
  phone: string | null;
  onboardingStatus: OnboardingStatus;
  bio: string | null;
  serviceRadiusKm: number | null;
  basePostcode: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProviderListParams = {
  page: number;
  pageSize: number;
  onboardingStatus?: OnboardingStatus;
  providerType?: ProviderType;
  isActive?: boolean;
};

export type ProviderUpdateInput = Partial<{
  provider_type: ProviderType;
  company_name: string;
  display_name: string;
  phone: string;
  bio: string;
  service_radius_km: number;
  base_postcode: string;
  is_active: boolean;
  onboarding_status: OnboardingStatus;
}>;
