from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum


class ProviderProfileBase(BaseModel):
    provider_type: ProviderTypeEnum | None = None
    company_name: str | None = None
    display_name: str | None = None
    phone: str | None = None
    bio: str | None = None
    service_radius_km: int | None = None
    base_postcode: str | None = None
    is_active: bool | None = None
    availability_slots: list[str] | None = None


class ProviderProfileAdminUpdate(ProviderProfileBase):
    onboarding_status: OnboardingStatusEnum | None = None


class ProviderProfileSelfUpdate(BaseModel):
    company_name: str | None = None
    display_name: str | None = None
    phone: str | None = None
    bio: str | None = None
    service_radius_km: int | None = None
    base_postcode: str | None = None
    availability_slots: list[str] | None = None


class ProviderProfileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    provider_type: ProviderTypeEnum
    company_name: str | None = None
    display_name: str | None = None
    phone: str | None = None
    onboarding_status: OnboardingStatusEnum
    bio: str | None = None
    service_radius_km: int | None = None
    base_postcode: str | None = None
    is_active: bool
    availability_slots: list[str] | None = None
    created_at: datetime
    updated_at: datetime


class ProviderServiceAssignment(BaseModel):
    service_id: UUID
    is_active: bool = True
    status: str = "active"
    custom_base_price: float | None = None
    service_radius_km: int | None = None
    notes: str | None = None


class ProviderServiceAssignmentRead(ProviderServiceAssignment):
    id: UUID
    created_at: datetime


class ProviderServiceAssignmentsUpdate(BaseModel):
    assignments: list[ProviderServiceAssignment]


class ProviderSearchRequest(BaseModel):
    postcode: str


class ProviderSearchMatch(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    display_name: str | None = None
    provider_type: ProviderTypeEnum
    base_postcode: str | None = None
    service_radius_km: int | None = None


class ProviderSearchResponse(BaseModel):
    postcode: str
    normalized_postcode: str
    total_matches: int
    message: str
    providers: list[ProviderSearchMatch]
