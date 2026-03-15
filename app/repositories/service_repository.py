from typing import Any
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.service import Service, ServiceCategory
from app.utils.enums import BookingModeEnum


class ServiceRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_categories(self, is_active: bool | None = None) -> list[ServiceCategory]:
        stmt = select(ServiceCategory).order_by(ServiceCategory.name.asc())
        if is_active is not None:
            stmt = stmt.where(ServiceCategory.is_active == is_active)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def create_category(self, *, name: str, slug: str, is_active: bool) -> ServiceCategory:
        category = ServiceCategory(name=name, slug=slug, is_active=is_active)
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

    async def update_service(self, service: Service, data: dict[str, Any]) -> Service:
        for key, value in data.items():
            setattr(service, key, value)
        await self.session.flush()
        await self.session.refresh(service)
        return service
