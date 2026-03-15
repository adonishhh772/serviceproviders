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


class ProviderProfileAdminUpdate(ProviderProfileBase):
    onboarding_status: OnboardingStatusEnum | None = None


class ProviderProfileSelfUpdate(BaseModel):
    company_name: str | None = None
    display_name: str | None = None
    phone: str | None = None
    bio: str | None = None
    service_radius_km: int | None = None
    base_postcode: str | None = None


class ProviderProfileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    provider_type: ProviderTypeEnum
    company_name: str | None = None
    display_name: str
    phone: str | None = None
    onboarding_status: OnboardingStatusEnum
    bio: str | None = None
    service_radius_km: int | None = None
    base_postcode: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
