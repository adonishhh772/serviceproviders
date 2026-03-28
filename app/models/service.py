import uuid
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, ForeignKey, Numeric, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base
from app.utils.enums import BookingModeEnum, PricingModeEnum

if TYPE_CHECKING:  # pragma: no cover
    from app.models.provider import ProviderService


class ServiceCategory(Base):
    __tablename__ = "service_categories"
    __table_args__ = (UniqueConstraint("slug", name="uq_service_category_slug"), UniqueConstraint("name", name="uq_service_category_name"))

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255))
    slug: Mapped[str] = mapped_column(String(255), index=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now(), nullable=False)

    services: Mapped[list["Service"]] = relationship("Service", back_populates="category")


class Service(Base):
    __tablename__ = "services"
    __table_args__ = (UniqueConstraint("slug", name="uq_service_slug"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    category_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("service_categories.id", ondelete="RESTRICT"), index=True)
    name: Mapped[str] = mapped_column(String(255))
    slug: Mapped[str] = mapped_column(String(255), index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    hero_copy: Mapped[str | None] = mapped_column(Text, nullable=True)
    long_description: Mapped[str | None] = mapped_column(Text, nullable=True)
    availability_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    booking_mode: Mapped[BookingModeEnum] = mapped_column(String(32), default=BookingModeEnum.GUIDED_ESTIMATE, index=True)
    pricing_mode: Mapped[PricingModeEnum] = mapped_column(String(32), default=PricingModeEnum.QUOTE_BASED)
    default_duration_minutes: Mapped[int | None] = mapped_column(nullable=True)
    minimum_price: Mapped[Numeric | None] = mapped_column(Numeric(10, 2), nullable=True)
    is_emergency_eligible: Mapped[bool] = mapped_column(Boolean, default=False)
    is_same_day_available: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, index=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(server_default=func.now(), onupdate=func.now(), nullable=False)

    category: Mapped[ServiceCategory] = relationship("ServiceCategory", back_populates="services")
    provider_assignments: Mapped[list["ProviderService"]] = relationship(
        "ProviderService", back_populates="service", cascade="all, delete-orphan"
    )
    pricing_tiers: Mapped[list["ServicePricingTier"]] = relationship(
        "ServicePricingTier", back_populates="service", cascade="all, delete-orphan"
    )
    faqs: Mapped[list["ServiceFAQ"]] = relationship(
        "ServiceFAQ", back_populates="service", cascade="all, delete-orphan"
    )
    coverage_zones: Mapped[list["ServicePostcodeCoverage"]] = relationship(
        "ServicePostcodeCoverage", back_populates="service", cascade="all, delete-orphan"
    )


class ServicePricingTier(Base):
    __tablename__ = "service_pricing_tiers"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("services.id", ondelete="CASCADE"), index=True)
    label: Mapped[str] = mapped_column(String(128))
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    amount: Mapped[str | None] = mapped_column(String(64), nullable=True)
    sort_order: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    service: Mapped["Service"] = relationship("Service", back_populates="pricing_tiers")


class ServiceFAQ(Base):
    __tablename__ = "service_faqs"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("services.id", ondelete="CASCADE"), index=True)
    question: Mapped[str] = mapped_column(String(512))
    answer: Mapped[str] = mapped_column(Text)
    sort_order: Mapped[int] = mapped_column(default=0)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    service: Mapped["Service"] = relationship("Service", back_populates="faqs")


class ServicePostcodeCoverage(Base):
    __tablename__ = "service_postcode_coverages"
    __table_args__ = (UniqueConstraint("service_id", "postcode_outward", name="uq_service_postcode_outward"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    service_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("services.id", ondelete="CASCADE"), index=True)
    postcode_outward: Mapped[str] = mapped_column(String(8), index=True)
    created_at: Mapped[datetime] = mapped_column(server_default=func.now(), nullable=False)

    service: Mapped["Service"] = relationship("Service", back_populates="coverage_zones")
