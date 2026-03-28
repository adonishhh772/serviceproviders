from typing import Any
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.provider import ProviderProfile, ProviderServiceArea
from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum


class ProviderRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    @staticmethod
    def _normalize_postcode(value: str) -> str:
        if not value:
            return ""
        return "".join(value.upper().split())

    @staticmethod
    def _format_postcode(value: str) -> str:
        clean = ProviderRepository._normalize_postcode(value)
        if len(clean) <= 3:
            return clean
        return f"{clean[:-3]} {clean[-3:]}"

    @staticmethod
    def _outward_code(value: str) -> str:
        clean = ProviderRepository._normalize_postcode(value)
        return clean[:-3] if len(clean) > 3 else clean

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
        if data.get("base_postcode"):
            await self.sync_primary_service_area(provider)
        return provider

    async def search_by_postcode(
        self,
        postcode: str,
        limit: int = 6,
    ) -> tuple[list[ProviderProfile], int, str, str]:
        normalized = self._normalize_postcode(postcode)
        outward = self._outward_code(normalized)
        formatted = self._format_postcode(normalized)

        normalized_column = func.replace(func.upper(ProviderProfile.base_postcode), " ", "")
        visibility_filters = (
            ProviderProfile.is_active.is_(True),
            ProviderProfile.onboarding_status == OnboardingStatusEnum.APPROVED,
            ProviderProfile.base_postcode.is_not(None),
        )

        stmt = (
            select(ProviderProfile)
            .where(*visibility_filters)
            .order_by(ProviderProfile.created_at.desc())
            .limit(limit)
        )
        if outward:
            stmt = stmt.where(normalized_column.like(f"{outward}%"))
        result = await self.session.execute(stmt)
        providers = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(ProviderProfile).where(*visibility_filters)
        if outward:
            count_stmt = count_stmt.where(normalized_column.like(f"{outward}%"))
        total = await self.session.scalar(count_stmt) or 0

        return providers, total, formatted, normalized

    async def save(self, provider: ProviderProfile, data: dict[str, Any]) -> ProviderProfile:
        for key, value in data.items():
            setattr(provider, key, value)
        await self.session.flush()
        if "base_postcode" in data:
            await self.sync_primary_service_area(provider)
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

    async def sync_primary_service_area(self, provider: ProviderProfile) -> None:
        result = await self.session.execute(
            select(ProviderServiceArea)
                .where(ProviderServiceArea.provider_id == provider.id)
                .where(ProviderServiceArea.is_primary.is_(True))
        )
        existing = result.scalars().first()
        postcode = provider.base_postcode
        if not postcode:
            if existing:
                await self.session.delete(existing)
            return
        formatted = self._format_postcode(postcode)
        if existing:
            existing.postcode = formatted
        else:
            area = ProviderServiceArea(provider_id=provider.id, postcode=formatted, is_primary=True)
            self.session.add(area)
