import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, Numeric, String, Text, JSON, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum

if TYPE_CHECKING:  # pragma: no cover
    from app.models.service import ProviderService
    from app.models.user import User


class ProviderProfile(Base):
    __tablename__ = "provider_profiles"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), unique=True, index=True)
    provider_type: Mapped[ProviderTypeEnum] = mapped_column(String(32), default=ProviderTypeEnum.SOLE_PROVIDER)
    company_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    display_name: Mapped[str] = mapped_column(String(255), default="")
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    onboarding_status: Mapped[OnboardingStatusEnum] = mapped_column(
        String(32), default=OnboardingStatusEnum.PENDING_REVIEW, index=True
    )
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    service_radius_km: Mapped[int | None] = mapped_column(nullable=True)
    base_postcode: Mapped[str | None] = mapped_column(String(16), nullable=True, index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    availability_slots: Mapped[list[str] | None] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now(), nullable=False)

    user: Mapped["User"] = relationship("User", back_populates="provider_profile")
    service_areas: Mapped[list["ProviderServiceArea"]] = relationship(
        "ProviderServiceArea", back_populates="provider", cascade="all, delete-orphan"
    )
    services: Mapped[list["ProviderService"]] = relationship(
        "ProviderService", back_populates="provider", cascade="all, delete-orphan"
    )


class ProviderServiceArea(Base):
    __tablename__ = "provider_service_areas"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    provider_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("provider_profiles.id", ondelete="CASCADE"), index=True)
    postcode: Mapped[str] = mapped_column(String(16))
    city: Mapped[str | None] = mapped_column(String(128), nullable=True)
    is_primary: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    provider: Mapped[ProviderProfile] = relationship("ProviderProfile", back_populates="service_areas")


class ProviderService(Base):
    __tablename__ = "provider_services"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    provider_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("provider_profiles.id", ondelete="CASCADE"), index=True)
    service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("services.id", ondelete="CASCADE"), index=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    status: Mapped[str] = mapped_column(String(32), default="active")
    custom_base_price: Mapped[Numeric | None] = mapped_column(Numeric(10, 2), nullable=True)
    service_radius_km: Mapped[int | None] = mapped_column(nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    provider: Mapped[ProviderProfile] = relationship("ProviderProfile", back_populates="services")
    service: Mapped["Service"] = relationship("Service", back_populates="provider_assignments")
