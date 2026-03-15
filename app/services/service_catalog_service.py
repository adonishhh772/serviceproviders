from typing import Any
from uuid import UUID

from app.models.service import Service, ServiceCategory
from app.repositories.service_repository import ServiceRepository
from app.services.audit_log_service import AuditLogService
from app.utils.enums import BookingModeEnum


def _slugify(value: str) -> str:
    return value.strip().lower().replace(" ", "-")


class ServiceCatalogService:
    def __init__(self, service_repo: ServiceRepository, audit_service: AuditLogService) -> None:
        self.service_repo = service_repo
        self.session = service_repo.session
        self.audit_service = audit_service

    async def list_categories(self, *, is_active: bool | None = None) -> list[ServiceCategory]:
        return await self.service_repo.list_categories(is_active=is_active)

    async def create_category(
        self, *, name: str, slug: str | None, is_active: bool, actor_user_id: UUID
    ) -> ServiceCategory:
        slug_value = slug or _slugify(name)
        category = await self.service_repo.create_category(name=name, slug=slug_value, is_active=is_active)
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="service.category.create",
            entity_type="service_category",
            entity_id=str(category.id),
            metadata={"name": category.name},
        )
        await self.session.commit()
        return category

    async def list_services(
        self,
        *,
        category_id: UUID | None = None,
        category_slug: str | None = None,
        booking_mode: BookingModeEnum | None = None,
        is_active: bool | None = None,
        page: int,
        page_size: int,
    ) -> tuple[list[Service], int]:
        offset = (page - 1) * page_size
        return await self.service_repo.list_services(
            category_id=category_id,
            category_slug=category_slug,
            booking_mode=booking_mode,
            is_active=is_active,
            offset=offset,
            limit=page_size,
        )

    async def create_service(self, data: dict[str, Any], actor_user_id: UUID) -> Service:
        payload = data.copy()
        if not payload.get("slug") and payload.get("name"):
            payload["slug"] = _slugify(payload["name"])
        service = await self.service_repo.create_service(payload)
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="service.create",
            entity_type="service",
            entity_id=str(service.id),
            metadata={"name": service.name},
        )
        await self.session.commit()
        return service

    async def update_service(self, service_id: UUID, data: dict[str, Any], actor_user_id: UUID) -> Service:
        service = await self.service_repo.get_service(service_id)
        payload = data.copy()
        if payload.get("name") and not payload.get("slug"):
            payload.setdefault("slug", _slugify(payload["name"]))
        updated = await self.service_repo.update_service(service, payload)
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="service.update",
            entity_type="service",
            entity_id=str(service_id),
            metadata={"fields": list(payload.keys())},
        )
        await self.session.commit()
        return updated

    async def get_service(self, service_id: UUID) -> Service:
        return await self.service_repo.get_service(service_id)
