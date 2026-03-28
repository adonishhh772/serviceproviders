from collections.abc import Sequence
from typing import Annotated, Callable

from fastapi import Depends
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.core.exceptions import AuthorizationException
from app.models.user import User
from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.job_repository import JobRepository
from app.repositories.job_message_repository import JobMessageRepository
from app.repositories.notification_repository import NotificationRepository
from app.repositories.permission_repository import PermissionRepository
from app.repositories.provider_repository import ProviderRepository
from app.repositories.quote_repository import QuoteRepository
from app.repositories.role_repository import RoleRepository
from app.repositories.service_repository import ServiceRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.dashboard_service import DashboardService
from app.services.job_service import JobService
from app.services.job_message_service import JobMessageService
from app.services.audit_log_service import AuditLogService
from app.services.notification_service import NotificationService, NotificationStream
from app.services.provider_service import ProviderService
from app.services.quote_service import QuoteService
from app.services.rbac_service import RBACService
from app.services.service_catalog_service import ServiceCatalogService
from app.services.public_service_service import PublicServiceService
from app.services.user_service import UserService

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def get_user_repository(db: AsyncSession = Depends(get_db_session)) -> UserRepository:
    return UserRepository(db)


async def get_role_repository(db: AsyncSession = Depends(get_db_session)) -> RoleRepository:
    return RoleRepository(db)


async def get_permission_repository(db: AsyncSession = Depends(get_db_session)) -> PermissionRepository:
    return PermissionRepository(db)


async def get_provider_repository(db: AsyncSession = Depends(get_db_session)) -> ProviderRepository:
    return ProviderRepository(db)


async def get_service_repository(db: AsyncSession = Depends(get_db_session)) -> ServiceRepository:
    return ServiceRepository(db)


async def get_job_repository(db: AsyncSession = Depends(get_db_session)) -> JobRepository:
    return JobRepository(db)


async def get_job_message_repository(db: AsyncSession = Depends(get_db_session)) -> JobMessageRepository:
    return JobMessageRepository(db)


async def get_quote_repository(db: AsyncSession = Depends(get_db_session)) -> QuoteRepository:
    return QuoteRepository(db)


async def get_notification_repository(db: AsyncSession = Depends(get_db_session)) -> NotificationRepository:
    return NotificationRepository(db)


async def get_audit_log_repository(db: AsyncSession = Depends(get_db_session)) -> AuditLogRepository:
    return AuditLogRepository(db)


async def get_notification_service(
    notification_repo: NotificationRepository = Depends(get_notification_repository),
) -> NotificationService:
    return NotificationService(notification_repo, stream=notification_stream)


async def get_audit_log_service(
    audit_repo: AuditLogRepository = Depends(get_audit_log_repository),
) -> AuditLogService:
    return AuditLogService(audit_repo)


async def get_user_service(user_repo: UserRepository = Depends(get_user_repository)) -> UserService:
    return UserService(user_repo)


async def get_rbac_service(
    user_repo: UserRepository = Depends(get_user_repository),
    role_repo: RoleRepository = Depends(get_role_repository),
    permission_repo: PermissionRepository = Depends(get_permission_repository),
    audit_service: AuditLogService = Depends(get_audit_log_service),
) -> RBACService:
    return RBACService(user_repo=user_repo, role_repo=role_repo, permission_repo=permission_repo, audit_service=audit_service)


async def get_auth_service(
    user_repo: UserRepository = Depends(get_user_repository),
    rbac_service: RBACService = Depends(get_rbac_service),
    audit_service: AuditLogService = Depends(get_audit_log_service),
) -> AuthService:
    return AuthService(user_repo=user_repo, rbac_service=rbac_service, audit_service=audit_service)


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)], auth_service: AuthService = Depends(get_auth_service)
) -> User:
    return await auth_service.get_current_user(token)


def permission_guard(required_permissions: Sequence[str]) -> Callable:
    async def dependency(
        current_user: Annotated[User, Depends(get_current_user)], rbac_service: RBACService = Depends(get_rbac_service)
    ) -> None:
        has_permissions = await rbac_service.user_has_permissions(current_user.id, required_permissions)
        if not has_permissions:
            raise AuthorizationException()

    return dependency


def permission_guard_any(required_permissions: Sequence[str]) -> Callable:
    async def dependency(
        current_user: Annotated[User, Depends(get_current_user)], rbac_service: RBACService = Depends(get_rbac_service)
    ) -> None:
        has_permissions = await rbac_service.user_has_any_permission(current_user.id, required_permissions)
        if not has_permissions:
            raise AuthorizationException()

    return dependency


async def get_provider_service(
    provider_repo: ProviderRepository = Depends(get_provider_repository),
    audit_service: AuditLogService = Depends(get_audit_log_service),
    notification_service: NotificationService = Depends(get_notification_service),
) -> ProviderService:
    return ProviderService(provider_repo, audit_service=audit_service, notification_service=notification_service)


async def get_service_catalog_service(
    service_repo: ServiceRepository = Depends(get_service_repository),
    audit_service: AuditLogService = Depends(get_audit_log_service),
) -> ServiceCatalogService:
    return ServiceCatalogService(service_repo, audit_service=audit_service)


async def get_public_service_service(
    service_repo: ServiceRepository = Depends(get_service_repository),
    provider_repo: ProviderRepository = Depends(get_provider_repository),
) -> PublicServiceService:
    return PublicServiceService(service_repo=service_repo, provider_repo=provider_repo)


async def get_job_service(
    job_repo: JobRepository = Depends(get_job_repository),
    provider_repo: ProviderRepository = Depends(get_provider_repository),
    audit_service: AuditLogService = Depends(get_audit_log_service),
    notification_service: NotificationService = Depends(get_notification_service),
) -> JobService:
    return JobService(
        job_repo=job_repo,
        provider_repo=provider_repo,
        audit_service=audit_service,
        notification_service=notification_service,
    )


async def get_job_message_service(
    message_repo: JobMessageRepository = Depends(get_job_message_repository),
    notification_service: NotificationService = Depends(get_notification_service),
) -> JobMessageService:
    return JobMessageService(message_repo=message_repo, notification_service=notification_service)


async def get_quote_service(
    quote_repo: QuoteRepository = Depends(get_quote_repository),
    audit_service: AuditLogService = Depends(get_audit_log_service),
    notification_service: NotificationService = Depends(get_notification_service),
    provider_repo: ProviderRepository = Depends(get_provider_repository),
) -> QuoteService:
    return QuoteService(
        quote_repo=quote_repo,
        audit_service=audit_service,
        notification_service=notification_service,
        provider_repo=provider_repo,
    )


async def get_dashboard_service(
    provider_repo: ProviderRepository = Depends(get_provider_repository),
    job_repo: JobRepository = Depends(get_job_repository),
    quote_repo: QuoteRepository = Depends(get_quote_repository),
) -> DashboardService:
    return DashboardService(provider_repo=provider_repo, job_repo=job_repo, quote_repo=quote_repo)
notification_stream = NotificationStream()
