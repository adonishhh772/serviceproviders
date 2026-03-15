from typing import Iterable
from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.quote import Quote, QuoteStatusHistory
from app.utils.enums import QuoteStatusEnum


class QuoteRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    def _apply_filters(
        self,
        stmt: Select,
        *,
        statuses: Iterable[QuoteStatusEnum] | None,
        provider_id: UUID | None,
        job_id: UUID | None,
    ) -> Select:
        if statuses:
            stmt = stmt.where(Quote.status.in_(list(statuses)))
        if provider_id:
            stmt = stmt.where(Quote.provider_id == provider_id)
        if job_id:
            stmt = stmt.where(Quote.job_id == job_id)
        return stmt

    async def list_quotes(
        self,
        *,
        statuses: Iterable[QuoteStatusEnum] | None = None,
        provider_id: UUID | None = None,
        job_id: UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Quote], int]:
        stmt = select(Quote).order_by(Quote.created_at.desc())
        stmt = self._apply_filters(stmt, statuses=statuses, provider_id=provider_id, job_id=job_id)
        result = await self.session.execute(stmt.offset(offset).limit(limit))
        items = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(Quote)
        count_stmt = self._apply_filters(count_stmt, statuses=statuses, provider_id=provider_id, job_id=job_id)
        total = await self.session.scalar(count_stmt) or 0
        return items, total

    async def get(self, quote_id: UUID) -> Quote:
        result = await self.session.execute(select(Quote).where(Quote.id == quote_id))
        quote = result.scalars().first()
        if not quote:
            raise NotFoundException(detail="Quote not found")
        return quote

    async def create(self, data: dict) -> Quote:
        quote = Quote(**data)
        self.session.add(quote)
        await self.session.flush()
        return quote

    async def save(self, quote: Quote, data: dict) -> Quote:
        for key, value in data.items():
            setattr(quote, key, value)
        await self.session.flush()
        await self.session.refresh(quote)
        return quote

    async def add_status_history(
        self,
        *,
        quote: Quote,
        old_status: QuoteStatusEnum | None,
        new_status: QuoteStatusEnum,
        changed_by_user_id: UUID | None,
        note: str | None,
    ) -> QuoteStatusHistory:
        history = QuoteStatusHistory(
            quote_id=quote.id,
            old_status=old_status,
            new_status=new_status,
            changed_by_user_id=changed_by_user_id,
            note=note,
        )
        self.session.add(history)
        await self.session.flush()
        return history

    async def count_pending_quotes(self) -> int:
        stmt = select(func.count()).select_from(Quote).where(Quote.status == QuoteStatusEnum.SUBMITTED)
        total = await self.session.scalar(stmt)
        return total or 0

    async def count_for_provider(self, provider_id: UUID, statuses: Iterable[QuoteStatusEnum] | None = None) -> int:
        stmt = select(func.count()).select_from(Quote).where(Quote.provider_id == provider_id)
        if statuses:
            stmt = stmt.where(Quote.status.in_(list(statuses)))
        total = await self.session.scalar(stmt)
        return total or 0
