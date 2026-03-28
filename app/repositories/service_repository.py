from typing import Any
from uuid import UUID

from sqlalchemy import Select, delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.exceptions import ConflictException, NotFoundException
from app.models.provider import ProviderProfile, ProviderService
from app.models.service import (
    Service,
    ServiceCategory,
    ServiceFAQ,
    ServicePostcodeCoverage,
    ServicePricingTier,
)
from app.utils.enums import BookingModeEnum


def _looks_like_full_postcode(value: str) -> bool:
    if len(value) < 3:
        return False
    tail = value[-3:]
    return tail[0].isdigit() and tail[1:].isalpha()


def _normalize_outward_code(value: str) -> str | None:
    clean = "".join(value.upper().split())
    if not clean:
        return None
    if len(clean) > 4 and _looks_like_full_postcode(clean):
        return clean[:-3]
    return clean


class ServiceRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_categories(self, is_active: bool | None = None) -> list[ServiceCategory]:
        stmt = select(ServiceCategory).order_by(ServiceCategory.name.asc())
        if is_active is not None:
            stmt = stmt.where(ServiceCategory.is_active == is_active)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def create_category(self, *, name: str, slug: str, summary: str | None, is_active: bool) -> ServiceCategory:
        category = ServiceCategory(name=name, slug=slug, summary=summary, is_active=is_active)
        self.session.add(category)
        try:
            await self.session.flush()
        except IntegrityError as exc:  # pragma: no cover - DB constraint
            raise ConflictException(detail="Service category already exists") from exc
        return category

    async def get_category_by_slug(self, slug: str) -> ServiceCategory | None:
        result = await self.session.execute(select(ServiceCategory).where(ServiceCategory.slug == slug))
        return result.scalars().first()

    async def get_category(self, category_id: UUID) -> ServiceCategory:
        result = await self.session.execute(select(ServiceCategory).where(ServiceCategory.id == category_id))
        category = result.scalars().first()
        if not category:
            raise NotFoundException(detail="Service category not found")
        return category

    def _service_filters(
        self,
        stmt: Select,
        *,
        category_id: UUID | None,
        category_slug: str | None,
        booking_mode: BookingModeEnum | None,
        is_active: bool | None,
    ) -> Select:
        if category_id:
            stmt = stmt.where(Service.category_id == category_id)
        if category_slug:
            stmt = stmt.join(ServiceCategory).where(ServiceCategory.slug == category_slug)
        if booking_mode:
            stmt = stmt.where(Service.booking_mode == booking_mode)
        if is_active is not None:
            stmt = stmt.where(Service.is_active == is_active)
        return stmt

    async def list_services(
        self,
        *,
        category_id: UUID | None = None,
        category_slug: str | None = None,
        booking_mode: BookingModeEnum | None = None,
        is_active: bool | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Service], int]:
        stmt = select(Service).order_by(Service.created_at.desc())
        stmt = self._service_filters(
            stmt,
            category_id=category_id,
            category_slug=category_slug,
            booking_mode=booking_mode,
            is_active=is_active,
        )
        result = await self.session.execute(stmt.offset(offset).limit(limit))
        items = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(Service)
        count_stmt = self._service_filters(
            count_stmt,
            category_id=category_id,
            category_slug=category_slug,
            booking_mode=booking_mode,
            is_active=is_active,
        )
        total = await self.session.scalar(count_stmt) or 0
        return items, total

    async def create_service(self, data: dict[str, Any]) -> Service:
        service = Service(**data)
        self.session.add(service)
        try:
            await self.session.flush()
        except IntegrityError as exc:  # pragma: no cover
            raise ConflictException(detail="Service with same slug already exists") from exc
        return service

    async def get_service(self, service_id: UUID) -> Service:
        result = await self.session.execute(select(Service).where(Service.id == service_id))
        service = result.scalars().first()
        if not service:
            raise NotFoundException(detail="Service not found")
        return service

    async def get_service_with_providers(self, service_id: UUID) -> Service:
        stmt = (
            select(Service)
            .where(Service.id == service_id)
            .options(
                selectinload(Service.provider_assignments).selectinload(ProviderService.provider),
            )
        )
        result = await self.session.execute(stmt)
        service = result.scalars().first()
        if not service:
            raise NotFoundException(detail="Service not found")
        return service

    async def update_service(self, service: Service, data: dict[str, Any]) -> Service:
        for key, value in data.items():
            setattr(service, key, value)
        await self.session.flush()
        await self.session.refresh(service)
        return service

    async def delete_service(self, service_id: UUID) -> None:
        service = await self.get_service(service_id)
        await self.session.delete(service)

    async def get_service_by_slugs(self, category_slug: str, service_slug: str) -> Service:
        stmt = (
            select(Service)
            .join(ServiceCategory)
            .where(ServiceCategory.slug == category_slug, Service.slug == service_slug)
            .options(
                selectinload(Service.category),
                selectinload(Service.pricing_tiers),
                selectinload(Service.faqs),
                selectinload(Service.coverage_zones),
                selectinload(Service.provider_assignments).selectinload(ProviderService.provider),
                selectinload(Service.provider_assignments).selectinload(ProviderService.provider).selectinload(
                    ProviderProfile.service_areas
                ),
            )
        )
        result = await self.session.execute(stmt)
        service = result.scalars().first()
        if not service:
            raise NotFoundException(detail="Service not found")
        return service

    async def list_services_by_postcode(
        self,
        *,
        postcode_outward: str,
        category_slug: str | None,
        booking_mode: BookingModeEnum | None,
        emergency_only: bool,
    ) -> list[Service]:
        stmt = (
            select(Service)
            .join(ServicePostcodeCoverage)
            .where(ServicePostcodeCoverage.postcode_outward == postcode_outward)
            .where(Service.is_active.is_(True))
            .options(
                selectinload(Service.category),
                selectinload(Service.pricing_tiers),
                selectinload(Service.coverage_zones),
                selectinload(Service.provider_assignments).selectinload(ProviderService.provider),
            )
        )
        if category_slug:
            stmt = stmt.join(ServiceCategory).where(ServiceCategory.slug == category_slug)
        if booking_mode:
            stmt = stmt.where(Service.booking_mode == booking_mode)
        if emergency_only:
            stmt = stmt.where(Service.is_emergency_eligible.is_(True))
        result = await self.session.execute(stmt)
        return list(result.scalars().unique().all())

    async def list_coverages(self, service_id: UUID) -> list[ServicePostcodeCoverage]:
        stmt = select(ServicePostcodeCoverage).where(ServicePostcodeCoverage.service_id == service_id)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def replace_coverages(self, service_id: UUID, outward_codes: list[str]) -> None:
        await self.session.execute(
            delete(ServicePostcodeCoverage).where(ServicePostcodeCoverage.service_id == service_id)
        )
        payload = []
        seen: set[str] = set()
        for code in outward_codes:
            outward = _normalize_outward_code(code)
            if not outward or outward in seen:
                continue
            seen.add(outward)
            payload.append(ServicePostcodeCoverage(service_id=service_id, postcode_outward=outward))
        if payload:
            self.session.add_all(payload)
        await self.session.flush()

    async def replace_pricing_tiers(self, service_id: UUID, tiers: list[dict[str, Any]]) -> list[ServicePricingTier]:
        await self.session.execute(delete(ServicePricingTier).where(ServicePricingTier.service_id == service_id))
        items = []
        for tier in tiers:
            pricing = ServicePricingTier(
                service_id=service_id,
                label=tier["label"],
                description=tier.get("description"),
                amount=tier.get("amount"),
                sort_order=tier.get("sort_order", 0),
            )
            items.append(pricing)
        self.session.add_all(items)
        await self.session.flush()
        return items

    async def replace_faqs(self, service_id: UUID, faqs: list[dict[str, Any]]) -> list[ServiceFAQ]:
        await self.session.execute(delete(ServiceFAQ).where(ServiceFAQ.service_id == service_id))
        records = []
        for faq in faqs:
            record = ServiceFAQ(
                service_id=service_id,
                question=faq["question"],
                answer=faq["answer"],
                sort_order=faq.get("sort_order", 0),
            )
            records.append(record)
        self.session.add_all(records)
        await self.session.flush()
        return records
