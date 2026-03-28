from collections.abc import Sequence
from uuid import UUID

from app.core.exceptions import NotFoundException
from app.models.permission import Permission
from app.models.role import Role
from app.models.user import User
from app.repositories.permission_repository import PermissionRepository
from app.repositories.role_repository import RoleRepository
from app.repositories.user_repository import UserRepository
from app.services.audit_log_service import AuditLogService


class RBACService:
    def __init__(
        self,
        user_repo: UserRepository,
        role_repo: RoleRepository,
        permission_repo: PermissionRepository,
        audit_service: AuditLogService | None = None,
    ) -> None:
        self.user_repo = user_repo
        self.role_repo = role_repo
        self.permission_repo = permission_repo
        self.session = user_repo.session
        self.audit_service = audit_service

    async def assign_role_to_user(self, user: User, role_name: str, actor_user_id: UUID | None = None) -> None:
        role = await self.role_repo.get_by_name(role_name)
        if not role:
            raise NotFoundException(detail="Role not found")
        await self.user_repo.add_role(user, role.id)
        if self.audit_service:
            await self.audit_service.log_action(
                actor_user_id=actor_user_id,
                action="rbac.role.assigned",
                entity_type="user",
                entity_id=str(user.id),
                metadata={"role": role_name},
            )

    async def list_roles(self) -> Sequence[Role]:
        return await self.role_repo.list()

    async def list_permissions(self) -> Sequence[Permission]:
        return await self.permission_repo.list()

    async def user_has_permissions(self, user_id: UUID, required_permissions: Sequence[str]) -> bool:
        if not required_permissions:
            return True
        user_permissions = await self.role_repo.list_permissions_for_user(user_id)
        permission_set = set(user_permissions)
        return all(permission in permission_set for permission in required_permissions)

    async def user_has_any_permission(self, user_id: UUID, permissions: Sequence[str]) -> bool:
        if not permissions:
            return True
        user_permissions = await self.role_repo.list_permissions_for_user(user_id)
        permission_set = set(user_permissions)
        return any(permission in permission_set for permission in permissions)

    async def list_user_roles(self, user_id: UUID) -> list[str]:
        return await self.role_repo.list_roles_for_user(user_id)

    async def list_user_permissions(self, user_id: UUID) -> list[str]:
        return await self.role_repo.list_permissions_for_user(user_id)

    async def commit(self) -> None:
        await self.session.commit()

    async def ensure_role(self, name: str, description: str | None = None) -> Role:
        role = await self.role_repo.get_by_name(name)
        if role:
            return role
        role = await self.role_repo.create(name=name, description=description)
        return role

    async def ensure_permission(self, code: str, description: str | None = None) -> Permission:
        permission = await self.permission_repo.get_by_code(code)
        if permission:
            return permission
        permission = await self.permission_repo.create(code=code, description=description)
        return permission

    async def attach_permission_to_role(self, role: Role, permission_code: str) -> None:
        permission = await self.permission_repo.get_by_code(permission_code)
        if not permission:
            raise NotFoundException(detail="Permission not found")
        exists = await self.role_repo.role_has_permission(role.id, permission.id)
        if exists:
            return
        await self.role_repo.assign_permission(role.id, permission.id)
