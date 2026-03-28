from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_current_user,
    get_job_message_service,
    get_job_service,
    get_provider_service,
    get_rbac_service,
    get_user_repository,
)
from app.core.exceptions import AuthorizationException
from app.models.job import Job
from app.models.user import User
from app.schemas.job_message import JobMessageCreate, JobMessageRead
from app.services.job_message_service import JobMessageService
from app.services.job_service import JobService
from app.services.provider_service import ProviderService
from app.services.rbac_service import RBACService
from app.repositories.user_repository import UserRepository
from app.utils.enums import JobMessageChannelEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/jobs/{job_id}/messages", tags=["job-messages"])


@router.get("/", response_model=PaginatedResult[JobMessageRead])
async def list_job_messages(
    job_id: UUID,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    channel: JobMessageChannelEnum | None = Query(None),
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    job_message_service: JobMessageService = Depends(get_job_message_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> PaginatedResult[JobMessageRead]:
    job = await job_service.get_job(job_id)
    context = await _resolve_view_context(job=job, user=current_user, provider_service=provider_service, rbac_service=rbac_service)
    if context["role"] == "provider" and not job.provider_messaging_enabled:
        return paginate([], 0, page, page_size)
    allowed_channels = _resolve_allowed_channels(role=context["role"])
    if channel and allowed_channels and channel not in allowed_channels:
        raise AuthorizationException()
    channels = [channel] if channel else allowed_channels
    items, total = await job_message_service.list_messages(
        job_id=job_id,
        page=page,
        page_size=page_size,
        channels=channels,
    )
    payload = [
        _serialize_message(message, current_user.id, hide_customer_details=context["hide_customer"])
        for message in items
    ]
    return paginate(payload, total, page, page_size)


@router.post("/", response_model=JobMessageRead, status_code=status.HTTP_201_CREATED)
async def create_job_message(
    job_id: UUID,
    payload: JobMessageCreate,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    job_message_service: JobMessageService = Depends(get_job_message_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
    user_repo: UserRepository = Depends(get_user_repository),
) -> JobMessageRead:
    job = await job_service.get_job(job_id)
    context = await _resolve_view_context(job=job, user=current_user, provider_service=provider_service, rbac_service=rbac_service)
    allowed_channels = _resolve_allowed_channels(role=context["role"])
    if payload.channel not in allowed_channels:
        raise AuthorizationException()
    if payload.channel == JobMessageChannelEnum.PROVIDER and context["role"] == "provider" and not job.provider_messaging_enabled:
        raise AuthorizationException()
    recipients = await _build_recipient_list(
        job=job,
        author_user_id=current_user.id,
        channel=payload.channel,
        user_repo=user_repo,
    )
    message = await job_message_service.create_message(
        job_id=job_id,
        author_user_id=current_user.id,
        author_role=context["role"],
        body=payload.body,
        notify_user_ids=recipients,
        channel=payload.channel,
    )
    return _serialize_message(message, current_user.id, hide_customer_details=context["hide_customer"])


async def _resolve_view_context(
    *,
    job: Job,
    user: User,
    provider_service: ProviderService,
    rbac_service: RBACService,
) -> dict:
    if await rbac_service.user_has_permissions(user.id, ["jobs.read_all"]):
        return {"role": "admin", "hide_customer": False}

    provider = await provider_service.get_existing_for_user(user)
    if provider and job.assigned_provider_id == provider.id:
        return {"role": "provider", "hide_customer": True}

    if job.customer_user_id and job.customer_user_id == user.id:
        return {"role": "customer", "hide_customer": False}

    raise AuthorizationException()


async def _build_recipient_list(
    *,
    job: Job,
    author_user_id: UUID,
    channel: JobMessageChannelEnum,
    user_repo: UserRepository,
) -> list[UUID]:
    recipients: list[UUID] = []
    if channel == JobMessageChannelEnum.PROVIDER:
        if job.customer_user_id and job.customer_user_id != author_user_id:
            recipients.append(job.customer_user_id)
        if job.assigned_provider and job.assigned_provider.user_id and job.assigned_provider.user_id != author_user_id:
            recipients.append(job.assigned_provider.user_id)
    else:
        admin_ids = await user_repo.list_user_ids_with_permissions(["jobs.read_all"])
        recipients.extend([admin_id for admin_id in admin_ids if admin_id != author_user_id])
        if job.customer_user_id and job.customer_user_id != author_user_id:
            recipients.append(job.customer_user_id)
    return list(dict.fromkeys(recipients))


def _resolve_allowed_channels(*, role: str) -> list[JobMessageChannelEnum]:
    if role == "provider":
        return [JobMessageChannelEnum.PROVIDER]
    return [JobMessageChannelEnum.PROVIDER, JobMessageChannelEnum.SUPPORT]


def _serialize_message(message, viewer_user_id: UUID, hide_customer_details: bool) -> JobMessageRead:
    author_name = message.author.full_name if message.author else "System"
    if hide_customer_details and message.author_role == 'customer':
        author_name = 'Customer'
    return JobMessageRead(
        id=message.id,
        job_id=message.job_id,
        author_role=message.author_role,
        author_display_name=author_name,
        body=message.body,
        created_at=message.created_at,
        is_author=message.author_user_id == viewer_user_id,
        channel=message.channel,
    )
