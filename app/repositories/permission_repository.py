from typing import Sequence
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.permission import Permission


class PermissionRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def get_by_code(self, code: str) -> Permission | None:
        result = await self.session.execute(select(Permission).where(Permission.code == code))
        return result.scalars().first()

    async def list(self) -> Sequence[Permission]:
        result = await self.session.execute(select(Permission))
        return result.scalars().all()

    async def create(self, code: str, description: str | None = None) -> Permission:
        permission = Permission(code=code, description=description)
        self.session.add(permission)
        await self.session.flush()
        return permission

    async def get(self, permission_id: UUID) -> Permission:
        result = await self.session.execute(select(Permission).where(Permission.id == permission_id))
        permission = result.scalars().first()
        if not permission:
            raise NotFoundException(detail="Permission not found")
        return permission
