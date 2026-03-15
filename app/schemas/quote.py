from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.utils.enums import QuoteStatusEnum


class QuoteBase(BaseModel):
    job_id: UUID
    provider_id: UUID
    amount: float
    labour_mode: str | None = None
    estimated_duration_minutes: int | None = None
    notes: str | None = None
    expires_at: datetime | None = None


class QuoteCreate(QuoteBase):
    pass


class QuoteUpdate(BaseModel):
    amount: float | None = None
    labour_mode: str | None = None
    estimated_duration_minutes: int | None = None
    notes: str | None = None
    expires_at: datetime | None = None
    status: QuoteStatusEnum | None = None


class QuoteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    job_id: UUID
    provider_id: UUID
    amount: float
    labour_mode: str | None
    estimated_duration_minutes: int | None
    notes: str | None
    status: QuoteStatusEnum
    expires_at: datetime | None
    created_at: datetime
    updated_at: datetime


class QuoteStatusHistoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    old_status: QuoteStatusEnum | None
    new_status: QuoteStatusEnum
    changed_by_user_id: UUID | None
    note: str | None
    created_at: datetime
