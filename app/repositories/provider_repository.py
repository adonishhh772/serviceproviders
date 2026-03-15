from typing import Any
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.provider import ProviderProfile
from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum


class ProviderRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    def _apply_filters(
        self,
        stmt: Select,
        onboarding_status: OnboardingStatusEnum | None,
        provider_type: ProviderTypeEnum | None,
        is_active: bool | None,
    ) -> Select:
        if onboarding_status:
            stmt = stmt.where(ProviderProfile.onboarding_status == onboarding_status)
        if provider_type:
            stmt = stmt.where(ProviderProfile.provider_type == provider_type)
        if is_active is not None:
            stmt = stmt.where(ProviderProfile.is_active == is_active)
        return stmt

    async def list_providers(
        self,
        *,
        onboarding_status: OnboardingStatusEnum | None = None,
        provider_type: ProviderTypeEnum | None = None,
        is_active: bool | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[ProviderProfile], int]:
        stmt = select(ProviderProfile).order_by(ProviderProfile.created_at.desc())
        stmt = self._apply_filters(stmt, onboarding_status, provider_type, is_active)
        items_result = await self.session.execute(stmt.offset(offset).limit(limit))
        items = list(items_result.scalars().all())

        count_stmt = select(func.count()).select_from(ProviderProfile)
        count_stmt = self._apply_filters(count_stmt, onboarding_status, provider_type, is_active)
        total = await self.session.scalar(count_stmt) or 0
        return items, total

    async def get(self, provider_id: UUID) -> ProviderProfile:
        result = await self.session.execute(select(ProviderProfile).where(ProviderProfile.id == provider_id))
        provider = result.scalars().first()
        if not provider:
            raise NotFoundException(detail="Provider not found")
        return provider

    async def get_by_user_id(self, user_id: UUID) -> ProviderProfile | None:
        result = await self.session.execute(select(ProviderProfile).where(ProviderProfile.user_id == user_id))
        return result.scalars().first()

    async def create(self, *, user_id: UUID, data: dict[str, Any]) -> ProviderProfile:
        provider = ProviderProfile(user_id=user_id, **data)
        self.session.add(provider)
        await self.session.flush()
        return provider

    async def save(self, provider: ProviderProfile, data: dict[str, Any]) -> ProviderProfile:
        for key, value in data.items():
            setattr(provider, key, value)
        await self.session.flush()
        await self.session.refresh(provider)
        return provider

    async def count_all(self) -> int:
        total = await self.session.scalar(select(func.count()).select_from(ProviderProfile))
        return total or 0

    async def count_active(self) -> int:
        stmt = select(func.count()).select_from(ProviderProfile).where(ProviderProfile.is_active.is_(True))
        total = await self.session.scalar(stmt)
        return total or 0

    async def count_pending_approvals(self) -> int:
        stmt = (
            select(func.count())
            .select_from(ProviderProfile)
            .where(ProviderProfile.onboarding_status == OnboardingStatusEnum.PENDING_REVIEW)
        )
        total = await self.session.scalar(stmt)
        return total or 0
