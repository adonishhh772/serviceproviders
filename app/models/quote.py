import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Numeric, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.utils.enums import QuoteStatusEnum

if TYPE_CHECKING:  # pragma: no cover
    from app.models.job import Job
    from app.models.provider import ProviderProfile


class Quote(Base):
    __tablename__ = "quotes"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    job_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("jobs.id", ondelete="CASCADE"), index=True)
    provider_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("provider_profiles.id", ondelete="CASCADE"), index=True)
    amount: Mapped[Numeric] = mapped_column(Numeric(10, 2))
    labour_mode: Mapped[str | None] = mapped_column(String(64), nullable=True)
    estimated_duration_minutes: Mapped[int | None] = mapped_column(nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[QuoteStatusEnum] = mapped_column(String(32), default=QuoteStatusEnum.DRAFT, index=True)
    expires_at: Mapped[datetime | None] = mapped_column(nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now(), nullable=False)

    job: Mapped["Job"] = relationship("Job", back_populates="quotes")
    provider: Mapped["ProviderProfile"] = relationship("ProviderProfile")
    status_history: Mapped[list["QuoteStatusHistory"]] = relationship(
        "QuoteStatusHistory", back_populates="quote", cascade="all, delete-orphan"
    )


class QuoteStatusHistory(Base):
    __tablename__ = "quote_status_history"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    quote_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("quotes.id", ondelete="CASCADE"), index=True)
    old_status: Mapped[QuoteStatusEnum | None] = mapped_column(String(32), nullable=True)
    new_status: Mapped[QuoteStatusEnum] = mapped_column(String(32))
    changed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    quote: Mapped[Quote] = relationship("Quote", back_populates="status_history")
