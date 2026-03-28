from typing import Sequence
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.job_message import JobMessage


class JobMessageRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_for_job(
        self,
        *,
        job_id: UUID,
        offset: int,
        limit: int,
        channels: Sequence[str] | None = None,
    ) -> Sequence[JobMessage]:
        stmt = (
            select(JobMessage)
            .where(JobMessage.job_id == job_id)
            .order_by(JobMessage.created_at.asc())
            .offset(offset)
            .limit(limit)
            .options(selectinload(JobMessage.author))
        )
        if channels:
            stmt = stmt.where(JobMessage.channel.in_(channels))
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def count_for_job(self, *, job_id: UUID, channels: Sequence[str] | None = None) -> int:
        stmt = select(func.count()).select_from(JobMessage).where(JobMessage.job_id == job_id)
        if channels:
            stmt = stmt.where(JobMessage.channel.in_(channels))
        total = await self.session.scalar(stmt)
        return total or 0

    async def create(
        self,
        *,
        job_id: UUID,
        author_user_id: UUID,
        author_role: str,
        body: str,
        channel: str,
    ) -> JobMessage:
        message = JobMessage(
            job_id=job_id,
            author_user_id=author_user_id,
            author_role=author_role,
            body=body.strip(),
            channel=channel,
        )
        self.session.add(message)
        await self.session.flush()
        await self.session.refresh(message)
        await self.session.refresh(message, attribute_names=['author'])
        return message
