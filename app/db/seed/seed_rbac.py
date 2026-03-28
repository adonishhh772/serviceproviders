import asyncio

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal
from app.repositories.permission_repository import PermissionRepository
from app.repositories.role_repository import RoleRepository
from app.repositories.service_repository import ServiceRepository
from app.repositories.user_repository import UserRepository
from app.services.rbac_service import RBACService
from app.utils.enums import PermissionEnum, RoleEnum

ROLE_PERMISSION_MATRIX: dict[RoleEnum, list[PermissionEnum]] = {
    RoleEnum.SUPER_ADMIN: list(PermissionEnum),
    RoleEnum.ADMIN: [
        PermissionEnum.DASHBOARD_READ_ADMIN,
        PermissionEnum.PROVIDERS_READ,
        PermissionEnum.PROVIDERS_WRITE,
        PermissionEnum.PROVIDERS_APPROVE,
        PermissionEnum.SERVICES_READ,
        PermissionEnum.SERVICES_MANAGE,
        PermissionEnum.JOBS_READ_ALL,
        PermissionEnum.JOBS_ASSIGN,
        PermissionEnum.JOBS_UPDATE_STATUS,
        PermissionEnum.QUOTES_READ_ALL,
        PermissionEnum.QUOTES_CREATE,
        PermissionEnum.QUOTES_UPDATE_OWN,
        PermissionEnum.RBAC_MANAGE,
    ],
    RoleEnum.PROVIDER: [
        PermissionEnum.DASHBOARD_READ_PROVIDER,
        PermissionEnum.PROVIDERS_READ,
        PermissionEnum.SERVICES_READ,
        PermissionEnum.JOBS_READ_OWN,
        PermissionEnum.JOBS_UPDATE_STATUS,
        PermissionEnum.QUOTES_READ_OWN,
        PermissionEnum.QUOTES_CREATE,
        PermissionEnum.QUOTES_UPDATE_OWN,
    ],
    RoleEnum.BUSINESS: [
        PermissionEnum.DASHBOARD_READ_PROVIDER,
        PermissionEnum.PROVIDERS_READ,
        PermissionEnum.SERVICES_READ,
        PermissionEnum.JOBS_READ_OWN,
        PermissionEnum.JOBS_UPDATE_STATUS,
        PermissionEnum.QUOTES_READ_OWN,
        PermissionEnum.QUOTES_CREATE,
        PermissionEnum.QUOTES_UPDATE_OWN,
    ],
    RoleEnum.USER: [],
}

DEFAULT_SERVICE_CATEGORIES = [
    {"name": "Plumbing", "slug": "plumbing"},
    {"name": "Electrical", "slug": "electrical"},
    {"name": "Handyman", "slug": "handyman"},
    {"name": "Builder", "slug": "builder"},
]


def create_rbac_service(session: AsyncSession) -> RBACService:
    user_repo = UserRepository(session)
    role_repo = RoleRepository(session)
    permission_repo = PermissionRepository(session)
    return RBACService(user_repo=user_repo, role_repo=role_repo, permission_repo=permission_repo)


async def seed() -> None:
    async with AsyncSessionLocal() as session:
        service = create_rbac_service(session)

        for permission in PermissionEnum:
            await service.ensure_permission(permission.value)

        for role in RoleEnum:
            await service.ensure_role(role.value)

        for role_enum, permissions in ROLE_PERMISSION_MATRIX.items():
            role = await service.role_repo.get_by_name(role_enum.value)
            if not role:
                continue
            for permission in permissions:
                await service.attach_permission_to_role(role, permission.value)

        service_repo = ServiceRepository(session)
        for category in DEFAULT_SERVICE_CATEGORIES:
            existing = await service_repo.get_category_by_slug(category["slug"])
            if existing:
                continue
            await service_repo.create_category(name=category["name"], slug=category["slug"], is_active=True)

        await session.commit()


if __name__ == "__main__":  # pragma: no cover - script entry point
    asyncio.run(seed())
