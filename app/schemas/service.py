from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.utils.enums import BookingModeEnum, PricingModeEnum


class ServiceCategoryCreate(BaseModel):
    name: str
    slug: str | None = None
    is_active: bool = True


class ServiceCategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    slug: str
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ServiceCreate(BaseModel):
    category_id: UUID
    name: str
    slug: str | None = None
    description: str | None = None
    booking_mode: BookingModeEnum = BookingModeEnum.GUIDED_ESTIMATE
    pricing_mode: PricingModeEnum = PricingModeEnum.QUOTE_BASED
    default_duration_minutes: int | None = None
    minimum_price: float | None = None
    is_emergency_eligible: bool = False
    is_active: bool = True


class ServiceUpdate(BaseModel):
    category_id: UUID | None = None
    name: str | None = None
    slug: str | None = None
    description: str | None = None
    booking_mode: BookingModeEnum | None = None
    pricing_mode: PricingModeEnum | None = None
    default_duration_minutes: int | None = None
    minimum_price: float | None = None
    is_emergency_eligible: bool | None = None
    is_active: bool | None = None


class ServiceRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    category_id: UUID
    name: str
    slug: str
    description: str | None
    booking_mode: BookingModeEnum
    pricing_mode: PricingModeEnum
    default_duration_minutes: int | None
    minimum_price: float | None
    is_emergency_eligible: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime
