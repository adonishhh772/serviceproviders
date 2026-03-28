from uuid import UUID

from sqlalchemy import select

from app.core.exceptions import AuthorizationException
from app.models.provider import ProviderProfile, ProviderService as ProviderServiceModel
from app.models.user import User
from app.repositories.provider_repository import ProviderRepository
from app.services.audit_log_service import AuditLogService
from app.services.notification_service import NotificationService
from app.utils.enums import NotificationTypeEnum, OnboardingStatusEnum, ProviderTypeEnum


class ProviderService:
    def __init__(
        self,
        provider_repo: ProviderRepository,
        audit_service: AuditLogService,
        notification_service: NotificationService,
    ) -> None:
        self.provider_repo = provider_repo
        self.session = provider_repo.session
        self.audit_service = audit_service
        self.notification_service = notification_service

    async def list_providers(
        self,
        *,
        onboarding_status: OnboardingStatusEnum | None,
        provider_type: ProviderTypeEnum | None,
        is_active: bool | None,
        page: int,
        page_size: int,
    ) -> tuple[list[ProviderProfile], int]:
        offset = (page - 1) * page_size
        return await self.provider_repo.list_providers(
            onboarding_status=onboarding_status,
            provider_type=provider_type,
            is_active=is_active,
            offset=offset,
            limit=page_size,
        )

    async def get_provider(self, provider_id: UUID) -> ProviderProfile:
        return await self.provider_repo.get(provider_id)

    async def get_or_create_for_user(self, user: User) -> ProviderProfile:
        provider = await self.provider_repo.get_by_user_id(user.id)
        if provider:
            return provider
        provider = await self.provider_repo.create(
            user_id=user.id,
            data={
                "provider_type": ProviderTypeEnum.SOLE_PROVIDER,
                "display_name": user.full_name or "Provider",
                "company_name": None,
                "onboarding_status": OnboardingStatusEnum.PENDING_REVIEW,
                "is_active": True,
            },
        )
        await self.session.commit()
        await self.session.refresh(provider)
        return provider

    async def get_existing_for_user(self, user: User) -> ProviderProfile | None:
        return await self.provider_repo.get_by_user_id(user.id)

    async def search_by_postcode(
        self, postcode: str, limit: int = 6
    ) -> tuple[list[ProviderProfile], int, str, str]:
        return await self.provider_repo.search_by_postcode(postcode=postcode, limit=limit)

    async def update_provider(self, provider_id: UUID, data: dict, actor_user_id: UUID) -> ProviderProfile:
        provider = await self.provider_repo.get(provider_id)
        updated = await self.provider_repo.save(provider, data)
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="provider.admin.update",
            entity_type="provider",
            entity_id=str(provider.id),
            metadata={"fields": list(data.keys())},
        )
        await self.session.commit()
        return updated

    async def update_self_provider(self, user: User, data: dict) -> ProviderProfile:
        provider = await self.get_or_create_for_user(user)
        updated = await self.provider_repo.save(provider, data)
        await self.audit_service.log_action(
            actor_user_id=user.id,
            action="provider.self.update",
            entity_type="provider",
            entity_id=str(provider.id),
            metadata={"fields": list(data.keys())},
        )
        await self.session.commit()
        return updated

    async def change_status(self, provider_id: UUID, status: OnboardingStatusEnum, actor_user_id: UUID) -> ProviderProfile:
        provider = await self.provider_repo.get(provider_id)
        updated = await self.provider_repo.save(provider, {"onboarding_status": status})
        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="provider.status.change",
            entity_type="provider",
            entity_id=str(provider.id),
            metadata={"status": status},
        )
        if self.notification_service:
            await self.notification_service.create_notification(
                user_id=provider.user_id,
                title="Provider status updated",
                message=f"Your provider status is now {status.value}",
                notif_type=NotificationTypeEnum.PROVIDER_STATUS,
                related_entity_type="provider",
                related_entity_id=str(provider.id),
            )
        await self.session.commit()
        return updated

    async def ensure_user_can_access(self, provider: ProviderProfile, user: User) -> None:
        if provider.user_id != user.id:
            raise AuthorizationException(detail="Cannot access other provider profile")

    async def get_self_provider(self, user: User) -> ProviderProfile:
        return await self.get_or_create_for_user(user)

    async def list_service_assignments(self, provider_id: UUID) -> list[ProviderServiceModel]:
        await self.provider_repo.get(provider_id)
        result = await self.session.execute(
            select(ProviderServiceModel).where(ProviderServiceModel.provider_id == provider_id)
        )
        return list(result.scalars().all())

    async def replace_service_assignments(
        self, provider_id: UUID, assignments: list[dict], actor_user_id: UUID
    ) -> list[ProviderServiceModel]:
        await self.provider_repo.get(provider_id)
        result = await self.session.execute(
            select(ProviderServiceModel).where(ProviderServiceModel.provider_id == provider_id)
        )
        existing = {assignment.service_id: assignment for assignment in result.scalars().all()}
        keep: set[UUID] = set()

        for item in assignments:
            service_id = item["service_id"]
            if isinstance(service_id, str):
                service_id = UUID(service_id)
            keep.add(service_id)
            payload = {
                "is_active": item.get("is_active", True),
                "status": item.get("status", "active"),
                "custom_base_price": item.get("custom_base_price"),
                "service_radius_km": item.get("service_radius_km"),
                "notes": item.get("notes"),
            }
            assignment = existing.get(service_id)
            if assignment:
                for key, value in payload.items():
                    setattr(assignment, key, value)
            else:
                new_assignment = ProviderServiceModel(provider_id=provider_id, service_id=service_id, **payload)
                self.session.add(new_assignment)

        for service_id, assignment in existing.items():
            if service_id not in keep:
                await self.session.delete(assignment)

        await self.audit_service.log_action(
            actor_user_id=actor_user_id,
            action="provider.services.update",
            entity_type="provider",
            entity_id=str(provider_id),
            metadata={"count": len(assignments)},
        )
        await self.session.commit()
        return await self.list_service_assignments(provider_id)
