import { ProviderProfile, ProviderProfileResponse } from '@/features/providers/types';

export const mapProviderProfile = (payload: ProviderProfileResponse): ProviderProfile => ({
  id: payload.id,
  userId: payload.user_id,
  providerType: payload.provider_type,
  companyName: payload.company_name,
  displayName: payload.display_name,
  phone: payload.phone,
  onboardingStatus: payload.onboarding_status,
  bio: payload.bio,
  serviceRadiusKm: payload.service_radius_km,
  basePostcode: payload.base_postcode,
  isActive: payload.is_active,
  createdAt: payload.created_at,
  updatedAt: payload.updated_at,
});
