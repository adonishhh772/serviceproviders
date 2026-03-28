import {
  ProviderProfile,
  ProviderProfileResponse,
  ProviderServiceAssignment,
  ProviderServiceAssignmentResponse,
} from '@/features/providers/types';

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
  availabilitySlots: payload.availability_slots,
  isActive: payload.is_active,
  createdAt: payload.created_at,
  updatedAt: payload.updated_at,
});

export const mapProviderServiceAssignment = (
  payload: ProviderServiceAssignmentResponse,
): ProviderServiceAssignment => ({
  id: payload.id,
  serviceId: payload.service_id,
  isActive: payload.is_active,
  status: payload.status,
  customBasePrice: payload.custom_base_price,
  serviceRadiusKm: payload.service_radius_km,
  notes: payload.notes,
  createdAt: payload.created_at,
});
