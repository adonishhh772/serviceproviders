from uuid import UUID

from app.core.exceptions import AuthorizationException
from app.models.provider import ProviderProfile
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
                "display_name": user.full_name,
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
