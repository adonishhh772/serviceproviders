from collections.abc import Iterable
from uuid import UUID

from app.core.exceptions import AuthorizationException, ConflictException
from app.models.job import Job
from app.models.provider import ProviderProfile
from app.repositories.job_repository import JobRepository
from app.repositories.provider_repository import ProviderRepository
from app.services.audit_log_service import AuditLogService
from app.services.notification_service import NotificationService
from app.utils.enums import JobStatusEnum, NotificationTypeEnum

CANCELLABLE_STATUSES = {
    JobStatusEnum.REQUEST_RECEIVED,
    JobStatusEnum.MATCHING,
    JobStatusEnum.QUOTE_PENDING,
    JobStatusEnum.QUOTE_SUBMITTED,
    JobStatusEnum.QUOTE_ACCEPTED,
    JobStatusEnum.PROVIDER_ASSIGNED,
    JobStatusEnum.ON_THE_WAY,
    JobStatusEnum.ARRIVED,
    JobStatusEnum.JOB_STARTED,
    JobStatusEnum.PAUSED,
}

ALLOWED_TRANSITIONS: dict[JobStatusEnum, set[JobStatusEnum]] = {
    JobStatusEnum.REQUEST_RECEIVED: {JobStatusEnum.MATCHING},
    JobStatusEnum.MATCHING: {JobStatusEnum.QUOTE_PENDING},
    JobStatusEnum.QUOTE_PENDING: {JobStatusEnum.QUOTE_SUBMITTED},
    JobStatusEnum.QUOTE_SUBMITTED: {JobStatusEnum.QUOTE_ACCEPTED},
    JobStatusEnum.QUOTE_ACCEPTED: {JobStatusEnum.PROVIDER_ASSIGNED},
    JobStatusEnum.PROVIDER_ASSIGNED: {JobStatusEnum.ON_THE_WAY},
    JobStatusEnum.ON_THE_WAY: {JobStatusEnum.ARRIVED},
    JobStatusEnum.ARRIVED: {JobStatusEnum.JOB_STARTED},
    JobStatusEnum.JOB_STARTED: {JobStatusEnum.PAUSED, JobStatusEnum.COMPLETED},
    JobStatusEnum.PAUSED: {JobStatusEnum.JOB_STARTED},
}


class JobService:
    def __init__(
        self,
        job_repo: JobRepository,
        provider_repo: ProviderRepository,
        audit_service: AuditLogService,
        notification_service: NotificationService,
    ) -> None:
        self.job_repo = job_repo
        self.provider_repo = provider_repo
        self.session = job_repo.session
        self.audit_service = audit_service
        self.notification_service = notification_service

    async def list_jobs(
        self,
        *,
        statuses: Iterable[JobStatusEnum] | None,
        service_id: UUID | None,
        assigned_provider_id: UUID | None,
        page: int,
        page_size: int,
    ) -> tuple[list[Job], int]:
        offset = (page - 1) * page_size
        return await self.job_repo.list_jobs(
            statuses=statuses,
            service_id=service_id,
            assigned_provider_id=assigned_provider_id,
            offset=offset,
            limit=page_size,
        )

    async def get_job(self, job_id: UUID) -> Job:
        return await self.job_repo.get(job_id)

    async def create_job(self, data: dict) -> Job:
        job = await self.job_repo.create(data)
        await self.job_repo.add_status_history(
            job=job,
            old_status=None,
            new_status=job.status,
            changed_by_user_id=data.get("created_by_user_id"),
            note="Job created",
        )
        await self.audit_service.log_action(
            actor_user_id=data.get("created_by_user_id"),
            action="job.create",
            entity_type="job",
            entity_id=str(job.id),
            metadata={"service_id": str(job.service_id)},
        )
        await self.session.commit()
        await self.session.refresh(job)
        return job

    async def update_job(self, job_id: UUID, data: dict) -> Job:
        job = await self.job_repo.get(job_id)
        updated = await self.job_repo.save(job, data)
        await self.session.commit()
        return updated

    async def assign_provider(self, job_id: UUID, provider_id: UUID, changed_by: UUID | None) -> Job:
        job = await self.job_repo.get(job_id)
        provider = await self.provider_repo.get(provider_id)
        updated = await self.job_repo.assign_provider(job, provider_id)
        await self.audit_service.log_action(
            actor_user_id=changed_by,
            action="job.assign_provider",
            entity_type="job",
            entity_id=str(job.id),
            metadata={"provider_id": str(provider_id)},
        )
        if self.notification_service:
            await self.notification_service.create_notification(
                user_id=provider.user_id,
                title="New job assignment",
                message=f"You have been assigned to job {job.id}",
                notif_type=NotificationTypeEnum.JOB_ASSIGNMENT,
                related_entity_type="job",
                related_entity_id=str(job.id),
            )
        if updated.status != JobStatusEnum.PROVIDER_ASSIGNED:
            await self._update_job_status(job=updated, new_status=JobStatusEnum.PROVIDER_ASSIGNED, changed_by=changed_by, note="Provider assigned")
            await self.session.refresh(updated)
        else:
            await self.session.commit()
            await self.session.refresh(updated)
        return updated

    async def update_status(
        self,
        *,
        job_id: UUID,
        new_status: JobStatusEnum,
        changed_by: UUID | None,
        note: str | None,
    ) -> Job:
        job = await self.job_repo.get(job_id)
        await self._update_job_status(job=job, new_status=new_status, changed_by=changed_by, note=note)
        await self.session.refresh(job)
        return job

    async def ensure_provider_access(self, job: Job, provider: ProviderProfile) -> None:
        if job.assigned_provider_id != provider.id:
            raise AuthorizationException(detail="Provider cannot access this job")

    async def _update_job_status(
        self,
        *,
        job: Job,
        new_status: JobStatusEnum,
        changed_by: UUID | None,
        note: str | None,
    ) -> None:
        current_status = job.status
        if current_status == new_status:
            return
        if not self._is_transition_allowed(current_status, new_status):
            raise ConflictException(detail=f"Invalid transition from {current_status} to {new_status}")
        job.status = new_status
        await self.job_repo.save(job, {"status": new_status})
        await self.job_repo.add_status_history(
            job=job,
            old_status=current_status,
            new_status=new_status,
            changed_by_user_id=changed_by,
            note=note,
        )
        await self.audit_service.log_action(
            actor_user_id=changed_by,
            action="job.status.update",
            entity_type="job",
            entity_id=str(job.id),
            metadata={"from": current_status, "to": new_status},
        )
        if self.notification_service and job.assigned_provider_id:
            provider = await self.provider_repo.get(job.assigned_provider_id)
            await self.notification_service.create_notification(
                user_id=provider.user_id,
                title="Job status updated",
                message=f"Job {job.id} status changed to {new_status.value}",
                notif_type=NotificationTypeEnum.JOB_STATUS,
                related_entity_type="job",
                related_entity_id=str(job.id),
            )
        await self.session.commit()

    def _is_transition_allowed(self, current_status: JobStatusEnum, new_status: JobStatusEnum) -> bool:
        if new_status == JobStatusEnum.CANCELLED and current_status != JobStatusEnum.COMPLETED:
            return True
        allowed = ALLOWED_TRANSITIONS.get(current_status, set())
        return new_status in allowed

    async def get_provider_counts(self, provider_id: UUID) -> dict[str, int]:
        total = await self.job_repo.count_for_provider(provider_id)
        active_statuses = [s for s in JobStatusEnum if s not in {JobStatusEnum.COMPLETED, JobStatusEnum.CANCELLED}]
        active = await self.job_repo.count_for_provider(provider_id, statuses=active_statuses)
        completed = await self.job_repo.count_for_provider(provider_id, statuses=[JobStatusEnum.COMPLETED])
        return {"total": total, "active": active, "completed": completed}
