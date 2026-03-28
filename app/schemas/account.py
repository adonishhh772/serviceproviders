from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr

from app.utils.enums import BookingModeEnum, JobStatusEnum, PricingModeEnum


class CustomerBookingRead(BaseModel):
    id: UUID
    service_name: str
    status: JobStatusEnum
    created_at: datetime
    postcode: str
    scheduled_start: datetime | None = None
    scheduled_end: datetime | None = None


class CustomerBookingServiceInfo(BaseModel):
    id: UUID
    name: str
    category: str | None = None
    description: str | None = None
    booking_mode: BookingModeEnum
    pricing_mode: PricingModeEnum
    minimum_price: float | None = None


class CustomerBookingProviderInfo(BaseModel):
    id: UUID
    display_name: str
    company_name: str | None = None
    phone: str | None = None
    base_postcode: str | None = None
    is_verified: bool


class CustomerBookingTimelineEntry(BaseModel):
    id: UUID
    status: JobStatusEnum
    note: str | None = None
    created_at: datetime


class CustomerBookingDetail(CustomerBookingRead):
    address_line: str
    city: str | None = None
    description: str | None = None
    booking_mode: BookingModeEnum
    estimated_duration_minutes: int | None = None
    customer_name: str
    customer_email: EmailStr | None = None
    customer_phone: str | None = None
    service: CustomerBookingServiceInfo
    provider: CustomerBookingProviderInfo | None = None
    timeline: list[CustomerBookingTimelineEntry]
    provider_messaging_enabled: bool = False


class BookingRescheduleRequest(BaseModel):
    scheduled_start: datetime
    scheduled_end: datetime | None = None
    note: str | None = None


class BookingCancelRequest(BaseModel):
    reason: str | None = None
