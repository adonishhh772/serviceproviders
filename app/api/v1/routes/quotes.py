from typing import Sequence
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_current_user,
    get_provider_service,
    get_quote_service,
    get_rbac_service,
    permission_guard,
    permission_guard_any,
)
from app.core.exceptions import AuthorizationException
from app.models.user import User
from app.schemas.quote import QuoteCreate, QuoteRead, QuoteUpdate
from app.services.provider_service import ProviderService
from app.services.quote_service import QuoteService
from app.services.rbac_service import RBACService
from app.utils.enums import QuoteStatusEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/quotes", tags=["quotes"])

quotes_read_guard = permission_guard_any(["quotes.read_all", "quotes.read_own"])


@router.get("/", response_model=PaginatedResult[QuoteRead], dependencies=[Depends(quotes_read_guard)])
async def list_quotes(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    statuses: Sequence[QuoteStatusEnum] | None = Query(None),
    provider_id: UUID | None = None,
    job_id: UUID | None = None,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> PaginatedResult[QuoteRead]:
    can_view_all = await rbac_service.user_has_permissions(current_user.id, ["quotes.read_all"])
    provider_filter = provider_id
    if not can_view_all:
        provider = await provider_service.get_self_provider(current_user)
        provider_filter = provider.id
    items, total = await quote_service.list_quotes(
        statuses=statuses,
        provider_id=provider_filter,
        job_id=job_id,
        page=page,
        page_size=page_size,
    )
    payload = [QuoteRead.model_validate(item) for item in items]
    return paginate(payload, total, page, page_size)


@router.get("/{quote_id}", response_model=QuoteRead, dependencies=[Depends(quotes_read_guard)])
async def get_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    provider_service: ProviderService = Depends(get_provider_service),
    rbac_service: RBACService = Depends(get_rbac_service),
) -> QuoteRead:
    quote = await quote_service.get_quote(quote_id)
    can_view_all = await rbac_service.user_has_permissions(current_user.id, ["quotes.read_all"])
    if not can_view_all:
        provider = await provider_service.get_self_provider(current_user)
        if quote.provider_id != provider.id:
            raise AuthorizationException()
    return QuoteRead.model_validate(quote)


@router.post(
    "/",
    response_model=QuoteRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(permission_guard(["quotes.create"]))],
)
async def create_quote(
    payload: QuoteCreate,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    provider_service: ProviderService = Depends(get_provider_service),
) -> QuoteRead:
    provider = await provider_service.get_self_provider(current_user)
    data = payload.model_dump(exclude={"provider_id"})
    data["provider_id"] = provider.id
    quote = await quote_service.create_quote(data, actor_user_id=current_user.id)
    return QuoteRead.model_validate(quote)


@router.patch(
    "/{quote_id}",
    response_model=QuoteRead,
    dependencies=[Depends(permission_guard(["quotes.update_own"]))],
)
async def update_quote(
    quote_id: UUID,
    payload: QuoteUpdate,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    rbac_service: RBACService = Depends(get_rbac_service),
    provider_service: ProviderService = Depends(get_provider_service),
) -> QuoteRead:
    quote = await quote_service.get_quote(quote_id)
    can_edit_all = await rbac_service.user_has_permissions(current_user.id, ["quotes.read_all"])
    provider = None
    if not can_edit_all:
        provider = await provider_service.get_self_provider(current_user)
        if quote.provider_id != provider.id:
            raise AuthorizationException()
    quote = await quote_service.update_quote(
        quote_id,
        payload.model_dump(exclude_none=True),
        provider=provider,
        actor_user_id=current_user.id,
    )
    return QuoteRead.model_validate(quote)


@router.post(
    "/{quote_id}/submit",
    response_model=QuoteRead,
    dependencies=[Depends(permission_guard(["quotes.update_own"]))],
)
async def submit_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    provider_service: ProviderService = Depends(get_provider_service),
) -> QuoteRead:
    provider = await provider_service.get_self_provider(current_user)
    quote = await quote_service.submit_quote(quote_id, provider)
    return QuoteRead.model_validate(quote)


@router.post(
    "/{quote_id}/withdraw",
    response_model=QuoteRead,
    dependencies=[Depends(permission_guard(["quotes.update_own"]))],
)
async def withdraw_quote(
    quote_id: UUID,
    current_user: User = Depends(get_current_user),
    quote_service: QuoteService = Depends(get_quote_service),
    provider_service: ProviderService = Depends(get_provider_service),
) -> QuoteRead:
    provider = await provider_service.get_self_provider(current_user)
    quote = await quote_service.withdraw_quote(quote_id, provider)
    return QuoteRead.model_validate(quote)
