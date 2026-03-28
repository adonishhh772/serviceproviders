from __future__ import annotations

import typing as t
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictException, NotFoundException
from app.models.user import User, UserRole
from app.models.role import RolePermission
from app.models.permission import Permission


class UserRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, *, email: str, hashed_password: str, full_name: str, phone: str | None = None) -> User:
        user = User(email=email, hashed_password=hashed_password, full_name=full_name, phone=phone)
        self.session.add(user)
        try:
            await self.session.flush()
        except IntegrityError as exc:  # pragma: no cover - relies on db
            raise ConflictException(detail="Email already registered") from exc
        return user

    async def get_by_email(self, email: str) -> User | None:
        result = await self.session.execute(select(User).where(User.email == email))
        return result.scalars().first()

    async def get(self, user_id: UUID) -> User:
        result = await self.session.execute(select(User).where(User.id == user_id))
        user = result.scalars().first()
        if not user:
            raise NotFoundException(detail="User not found")
        return user

    async def list(self) -> t.Sequence[User]:
        result = await self.session.execute(select(User))
        return result.scalars().all()

    async def add_role(self, user: User, role_id: UUID) -> UserRole:
        mapping = UserRole(user_id=user.id, role_id=role_id)
        self.session.add(mapping)
        await self.session.flush()
        return mapping

    async def list_user_ids_with_permissions(self, permission_codes: t.Sequence[str]) -> list[UUID]:
        if not permission_codes:
            return []
        stmt = (
            select(User.id)
            .join(UserRole, UserRole.user_id == User.id)
            .join(RolePermission, RolePermission.role_id == UserRole.role_id)
            .join(Permission, Permission.id == RolePermission.permission_id)
            .where(Permission.code.in_(permission_codes))
            .distinct()
        )
        result = await self.session.execute(stmt)
        return [row[0] for row in result.all()]
