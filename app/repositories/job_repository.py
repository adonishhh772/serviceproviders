from collections.abc import Sequence
from typing import Iterable
from uuid import UUID

from sqlalchemy import Select, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.core.exceptions import NotFoundException
from app.models.job import Job, JobStatusHistory
from app.models.provider import ProviderProfile
from app.models.service import Service
from app.utils.enums import JobStatusEnum


class JobRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    def _apply_filters(
        self,
        stmt: Select,
        *,
        statuses: Iterable[JobStatusEnum] | None,
        service_id: UUID | None,
        assigned_provider_id: UUID | None,
    ) -> Select:
        if statuses:
            stmt = stmt.where(Job.status.in_(list(statuses)))
        if service_id:
            stmt = stmt.where(Job.service_id == service_id)
        if assigned_provider_id:
            stmt = stmt.where(Job.assigned_provider_id == assigned_provider_id)
        return stmt

    async def list_jobs(
        self,
        *,
        statuses: Iterable[JobStatusEnum] | None = None,
        service_id: UUID | None = None,
        assigned_provider_id: UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[Job], int]:
        stmt = select(Job).order_by(Job.created_at.desc())
        stmt = self._apply_filters(
            stmt,
            statuses=statuses,
            service_id=service_id,
            assigned_provider_id=assigned_provider_id,
        )
        result = await self.session.execute(stmt.offset(offset).limit(limit))
        items = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(Job)
        count_stmt = self._apply_filters(
            count_stmt,
            statuses=statuses,
            service_id=service_id,
            assigned_provider_id=assigned_provider_id,
        )
        total = await self.session.scalar(count_stmt) or 0
        return items, total

    async def get(self, job_id: UUID) -> Job:
        result = await self.session.execute(
            select(Job)
                .where(Job.id == job_id)
                .options(
                selectinload(Job.status_history),
                selectinload(Job.service),
                selectinload(Job.assigned_provider).selectinload(ProviderProfile.user),
            )
        )
        job = result.scalars().first()
        if not job:
            raise NotFoundException(detail="Job not found")
        return job

    async def create(self, data: dict) -> Job:
        job = Job(**data)
        self.session.add(job)
        await self.session.flush()
        return job

    async def save(self, job: Job, data: dict) -> Job:
        for key, value in data.items():
            setattr(job, key, value)
        await self.session.flush()
        await self.session.refresh(job)
        return job

    async def assign_provider(self, job: Job, provider_id: UUID) -> Job:
        job.assigned_provider_id = provider_id
        await self.session.flush()
        await self.session.refresh(job)
        return job

    async def delete(self, job: Job) -> None:
        await self.session.delete(job)

    async def add_status_history(
        self,
        *,
        job: Job,
        old_status: JobStatusEnum | None,
        new_status: JobStatusEnum,
        changed_by_user_id: UUID | None,
        note: str | None,
    ) -> JobStatusHistory:
        history = JobStatusHistory(
            job_id=job.id,
            old_status=old_status,
            new_status=new_status,
            changed_by_user_id=changed_by_user_id,
            note=note,
        )
        self.session.add(history)
        await self.session.flush()
        return history

    async def count_all(self) -> int:
        total = await self.session.scalar(select(func.count()).select_from(Job))
        return total or 0

    async def count_by_status(self) -> list[tuple[JobStatusEnum, int]]:
        stmt = select(Job.status, func.count()).group_by(Job.status)
        result = await self.session.execute(stmt)
        return [(JobStatusEnum(row[0]), row[1]) for row in result.all()]

    async def count_for_provider(self, provider_id: UUID, statuses: Iterable[JobStatusEnum] | None = None) -> int:
        stmt = select(func.count()).select_from(Job).where(Job.assigned_provider_id == provider_id)
        if statuses:
            stmt = stmt.where(Job.status.in_(list(statuses)))
        total = await self.session.scalar(stmt)
        return total or 0

    async def recent_jobs(self, limit: int = 5) -> list[Job]:
        stmt = select(Job).order_by(Job.created_at.desc()).limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())
    async def list_for_provider(
        self,
        provider_id: UUID,
        limit: int = 5,
        statuses: Iterable[JobStatusEnum] | None = None,
    ) -> list[Job]:
        stmt = (
            select(Job)
            .where(Job.assigned_provider_id == provider_id)
            .order_by(Job.created_at.desc())
            .options(selectinload(Job.service))
        )
        if statuses:
            stmt = stmt.where(Job.status.in_(list(statuses)))
        stmt = stmt.limit(limit)
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def list_for_customer(self, user_id: UUID, limit: int = 20) -> list[Job]:
        stmt = (
            select(Job)
            .where(Job.customer_user_id == user_id)
            .order_by(Job.created_at.desc())
            .limit(limit)
            .options(selectinload(Job.service))
        )
        result = await self.session.execute(stmt)
        return list(result.scalars().all())

    async def get_for_customer(self, *, job_id: UUID, user_id: UUID) -> Job:
        stmt = (
            select(Job)
            .where(Job.id == job_id, Job.customer_user_id == user_id)
            .options(
                selectinload(Job.service).selectinload(Service.category),
                selectinload(Job.assigned_provider),
                selectinload(Job.status_history),
            )
        )
        result = await self.session.execute(stmt)
        job = result.scalars().first()
        if not job:
            raise NotFoundException(detail="Booking not found")
        job.status_history.sort(key=lambda entry: entry.created_at)
        return job

    async def attach_customer_to_jobs(self, *, email: str, user_id: UUID) -> int:
        stmt = (
            update(Job)
            .where(Job.customer_user_id.is_(None), Job.customer_email == email)
            .values(customer_user_id=user_id)
        )
        result = await self.session.execute(stmt)
        return result.rowcount or 0
