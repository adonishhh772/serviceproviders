from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.utils.enums import BookingModeEnum, PricingModeEnum


class ServiceCategoryCreate(BaseModel):
    name: str
    slug: str | None = None
    summary: str | None = None
    is_active: bool = True


class ServiceCategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str
    summary: str | None = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ServiceCreate(BaseModel):
    category_id: UUID
    name: str
    slug: str | None = None
    description: str | None = None
    hero_copy: str | None = None
    long_description: str | None = None
    availability_note: str | None = None
    booking_mode: BookingModeEnum = BookingModeEnum.GUIDED_ESTIMATE
    pricing_mode: PricingModeEnum = PricingModeEnum.QUOTE_BASED
    default_duration_minutes: int | None = None
    minimum_price: float | None = None
    is_emergency_eligible: bool = False
    is_same_day_available: bool = False
    is_active: bool = True


class ServiceUpdate(BaseModel):
    category_id: UUID | None = None
    name: str | None = None
    slug: str | None = None
    description: str | None = None
    hero_copy: str | None = None
    long_description: str | None = None
    availability_note: str | None = None
    booking_mode: BookingModeEnum | None = None
    pricing_mode: PricingModeEnum | None = None
    default_duration_minutes: int | None = None
    minimum_price: float | None = None
    is_emergency_eligible: bool | None = None
    is_same_day_available: bool | None = None
    is_active: bool | None = None


class ServiceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category_id: UUID
    name: str
    slug: str
    description: str | None
    hero_copy: str | None
    long_description: str | None
    availability_note: str | None
    booking_mode: BookingModeEnum
    pricing_mode: PricingModeEnum
    default_duration_minutes: int | None
    minimum_price: float | None
    is_emergency_eligible: bool
    is_same_day_available: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ServiceCoverageUpdate(BaseModel):
    postcode_outwards: list[str]


class ServiceCoverageRead(BaseModel):
    postcode_outward: str


class ServicePricingTierInput(BaseModel):
    label: str
    description: str | None = None
    amount: str | None = None
    sort_order: int = 0


class ServicePricingTierRead(ServicePricingTierInput):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime


class ServiceFAQInput(BaseModel):
    question: str
    answer: str
    sort_order: int = 0


class ServiceFAQRead(ServiceFAQInput):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
