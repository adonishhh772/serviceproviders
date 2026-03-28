from typing import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.permission import Permission
from app.models.role import Role, RolePermission
from app.models.user import UserRole


class RoleRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_name(self, name: str) -> Role | None:
        result = await self.session.execute(select(Role).where(Role.name == name))
        return result.scalars().first()

    async def get(self, role_id: UUID) -> Role:
        result = await self.session.execute(select(Role).where(Role.id == role_id))
        role = result.scalars().first()
        if not role:
            raise NotFoundException(detail="Role not found")
        return role

    async def list(self) -> Sequence[Role]:
        result = await self.session.execute(select(Role))
        return result.scalars().all()

    async def create(self, name: str, description: str | None = None) -> Role:
        role = Role(name=name, description=description)
        self.session.add(role)
        await self.session.flush()
        return role

    async def assign_permission(self, role_id: UUID, permission_id: UUID) -> RolePermission:
        mapping = RolePermission(role_id=role_id, permission_id=permission_id)
        self.session.add(mapping)
        await self.session.flush()
        return mapping

    async def role_has_permission(self, role_id: UUID, permission_id: UUID) -> bool:
        stmt = select(RolePermission.id).where(
            RolePermission.role_id == role_id, RolePermission.permission_id == permission_id
        )
        result = await self.session.execute(stmt)
        return result.scalars().first() is not None

    async def list_permissions_for_user(self, user_id: UUID) -> Sequence[str]:
        stmt = (
            select(Permission.code)
            .join(RolePermission, RolePermission.permission_id == Permission.id)
            .join(UserRole, RolePermission.role_id == UserRole.role_id)
            .where(UserRole.user_id == user_id)
        )
        result = await self.session.execute(stmt)
        return result.scalars().all()

    async def list_roles_for_user(self, user_id: UUID) -> Sequence[str]:
        stmt = select(Role.name).join(UserRole, Role.id == UserRole.role_id).where(UserRole.user_id == user_id)
        result = await self.session.execute(stmt)
        return result.scalars().all()
