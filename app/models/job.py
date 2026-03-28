import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.utils.enums import BookingModeEnum, JobStatusEnum

if TYPE_CHECKING:  # pragma: no cover
    from app.models.provider import ProviderProfile
    from app.models.quote import Quote
    from app.models.job_message import JobMessage
    from app.models.service import Service
    from app.models.user import User


class Job(Base):
    __tablename__ = "jobs"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    customer_name: Mapped[str] = mapped_column(String(255))
    customer_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    customer_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    postcode: Mapped[str] = mapped_column(String(16), index=True)
    address_line: Mapped[str] = mapped_column(String(255))
    city: Mapped[str | None] = mapped_column(String(128), nullable=True)
    service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("services.id", ondelete="RESTRICT"), index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    booking_mode: Mapped[BookingModeEnum] = mapped_column(String(32), index=True)
    status: Mapped[JobStatusEnum] = mapped_column(String(32), index=True, default=JobStatusEnum.REQUEST_RECEIVED)
    assigned_provider_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("provider_profiles.id", ondelete="SET NULL"), index=True, nullable=True
    )
    customer_user_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True, nullable=True
    )
    provider_messaging_enabled: Mapped[bool] = mapped_column(Boolean, default=False, server_default=func.false())
    estimated_duration_minutes: Mapped[int | None] = mapped_column(nullable=True)
    scheduled_start: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    scheduled_end: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_by_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now(), nullable=False)

    service: Mapped["Service"] = relationship("Service")
    assigned_provider: Mapped[Optional["ProviderProfile"]] = relationship("ProviderProfile")
    created_by_user: Mapped[Optional["User"]] = relationship("User", foreign_keys=[created_by_user_id])
    customer_user: Mapped[Optional["User"]] = relationship("User", foreign_keys=[customer_user_id])
    status_history: Mapped[list["JobStatusHistory"]] = relationship(
        "JobStatusHistory", back_populates="job", cascade="all, delete-orphan"
    )
    quotes: Mapped[list["Quote"]] = relationship("Quote", back_populates="job", cascade="all, delete-orphan")
    messages: Mapped[list["JobMessage"]] = relationship(
        "JobMessage", back_populates="job", cascade="all, delete-orphan"
    )


class JobStatusHistory(Base):
    __tablename__ = "job_status_history"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), index=True)
    old_status: Mapped[JobStatusEnum | None] = mapped_column(String(32), nullable=True)
    new_status: Mapped[JobStatusEnum] = mapped_column(String(32))
    changed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    job: Mapped[Job] = relationship("Job", back_populates="status_history")
