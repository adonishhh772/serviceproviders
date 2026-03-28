from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr

from app.utils.enums import BookingModeEnum, JobStatusEnum


class JobBase(BaseModel):
    customer_name: str
    customer_email: EmailStr | None = None
    customer_phone: str | None = None
    postcode: str
    address_line: str
    city: str | None = None
    service_id: UUID
    description: str | None = None
    booking_mode: BookingModeEnum
    estimated_duration_minutes: int | None = None
    scheduled_start: datetime | None = None
    scheduled_end: datetime | None = None


class JobCreate(JobBase):
    created_by_user_id: UUID | None = None


class JobUpdate(BaseModel):
    customer_name: str | None = None
    customer_email: EmailStr | None = None
    customer_phone: str | None = None
    postcode: str | None = None
    address_line: str | None = None
    city: str | None = None
    service_id: UUID | None = None
    description: str | None = None
    booking_mode: BookingModeEnum | None = None
    estimated_duration_minutes: int | None = None
    assigned_provider_id: UUID | None = None
    scheduled_start: datetime | None = None
    scheduled_end: datetime | None = None


class JobAssignProviderRequest(BaseModel):
    provider_id: UUID


class JobStatusUpdateRequest(BaseModel):
    new_status: JobStatusEnum
    note: str | None = None


class JobStatusHistoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    old_status: JobStatusEnum | None
    new_status: JobStatusEnum
    changed_by_user_id: UUID | None
    note: str | None
    created_at: datetime


class JobTimelineEntry(BaseModel):
    id: UUID
    status: JobStatusEnum
    note: str | None = None
    created_at: datetime


class JobRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    customer_name: str
    customer_email: EmailStr | None
    customer_phone: str | None
    postcode: str
    address_line: str
    city: str | None
    service_id: UUID
    description: str | None
    booking_mode: BookingModeEnum
    status: JobStatusEnum
    assigned_provider_id: UUID | None
    estimated_duration_minutes: int | None
    scheduled_start: datetime | None
    scheduled_end: datetime | None
    created_by_user_id: UUID | None
    customer_user_id: UUID | None = None
    provider_messaging_enabled: bool = False
    created_at: datetime
    updated_at: datetime


class JobDetailRead(JobRead):
    timeline: list[JobTimelineEntry] = []


class JobSummary(BaseModel):
    id: UUID
    customer_name: str
    status: JobStatusEnum
    created_at: datetime
