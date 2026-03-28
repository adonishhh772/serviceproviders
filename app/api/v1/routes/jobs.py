from typing import Sequence
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_current_user,
    get_job_service,
    get_provider_service,
    get_rbac_service,
    permission_guard,
    permission_guard_any,
)
from app.models.job import Job
from app.models.user import User
from app.schemas.job import (
    JobAssignProviderRequest,
    JobCreate,
    JobDetailRead,
    JobRead,
    JobStatusUpdateRequest,
    JobTimelineEntry,
    JobUpdate,
)
from app.services.job_service import JobService
from app.services.provider_service import ProviderService
from app.services.rbac_service import RBACService
from app.utils.enums import JobStatusEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/jobs", tags=["jobs"])

jobs_read_guard = permission_guard_any(["jobs.read_all", "jobs.read_own"])


@router.get("/", response_model=PaginatedResult[JobRead], dependencies=[Depends(jobs_read_guard)])
async def list_jobs(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    statuses: Sequence[JobStatusEnum] | None = Query(None),
    service_id: UUID | None = None,
    assigned_provider_id: UUID | None = None,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> PaginatedResult[JobRead]:
    can_view_all = await rbac_service.user_has_permissions(current_user.id, ["jobs.read_all"])
    provider_filter = assigned_provider_id
    if not can_view_all:
        provider = await provider_service.get_self_provider(current_user)
        provider_filter = provider.id
    items, total = await job_service.list_jobs(
        statuses=statuses,
        service_id=service_id,
        assigned_provider_id=provider_filter,
        page=page,
        page_size=page_size,
    )
    payload = [JobRead.model_validate(item) for item in items]
    return paginate(payload, total, page, page_size)


@router.get("/{job_id}", response_model=JobDetailRead, dependencies=[Depends(jobs_read_guard)])
async def get_job(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> JobDetailRead:
    job = await job_service.get_job(job_id)
    can_view_all = await rbac_service.user_has_permissions(current_user.id, ["jobs.read_all"])
    if not can_view_all:
        provider = await provider_service.get_self_provider(current_user)
        await job_service.ensure_provider_access(job, provider)
    return _build_job_detail(job)


@router.post(
    "/",
    response_model=JobRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(permission_guard(["jobs.assign"]))],
)
async def create_job(
    payload: JobCreate,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> JobRead:
    data = payload.model_dump()
    data["created_by_user_id"] = current_user.id
    job = await job_service.create_job(data)
    return JobRead.model_validate(job)


@router.patch(
    "/{job_id}",
    response_model=JobRead,
    dependencies=[Depends(permission_guard(["jobs.assign"]))],
)
async def update_job(
    job_id: UUID,
    payload: JobUpdate,
    job_service: JobService = Depends(get_job_service),
) -> JobRead:
    job = await job_service.update_job(job_id, payload.model_dump(exclude_none=True))
    return JobRead.model_validate(job)


@router.post(
    "/{job_id}/assign-provider",
    response_model=JobRead,
    dependencies=[Depends(permission_guard(["jobs.assign"]))],
)
async def assign_provider(
    job_id: UUID,
    payload: JobAssignProviderRequest,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> JobRead:
    job = await job_service.assign_provider(job_id, payload.provider_id, current_user.id)
    return JobRead.model_validate(job)


@router.post(
    "/{job_id}/status",
    response_model=JobRead,
    dependencies=[Depends(permission_guard(["jobs.update_status"]))],
)
async def update_status(
    job_id: UUID,
    payload: JobStatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> JobRead:
    job = await job_service.get_job(job_id)
    can_manage_all = await rbac_service.user_has_permissions(current_user.id, ["jobs.read_all"])
    if not can_manage_all:
        provider = await provider_service.get_self_provider(current_user)
        await job_service.ensure_provider_access(job, provider)
    job = await job_service.update_status(
        job_id=job_id,
        new_status=payload.new_status,
        changed_by=current_user.id,
        note=payload.note,
    )
    return JobRead.model_validate(job)


@router.post(
    "/{job_id}/handover-messaging",
    response_model=JobRead,
    dependencies=[Depends(permission_guard(["jobs.update_status"]))],
)
async def handover_messaging(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> JobRead:
    job = await job_service.enable_provider_messaging(job_id, current_user.id)
    return JobRead.model_validate(job)


@router.delete(
    "/{job_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(permission_guard(["jobs.assign"]))],
)
async def delete_job(
    job_id: UUID,
    job_service: JobService = Depends(get_job_service),
    current_user: User = Depends(get_current_user),
) -> None:
    await job_service.delete_job(job_id, current_user.id)


def _build_job_detail(job: Job) -> JobDetailRead:
    base = JobRead.model_validate(job)
    timeline = [
        JobTimelineEntry(
            id=entry.id,
            status=entry.new_status,
            note=entry.note,
            created_at=entry.created_at,
        )
        for entry in sorted(job.status_history, key=lambda item: item.created_at)
    ]
    return JobDetailRead(**base.model_dump(), timeline=timeline)
