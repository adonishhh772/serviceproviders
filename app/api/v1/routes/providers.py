from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import get_current_user, get_provider_service, permission_guard
from app.models.user import User
from app.schemas.provider import (
    ProviderProfileAdminUpdate,
    ProviderProfileRead,
    ProviderProfileSelfUpdate,
    ProviderSearchRequest,
    ProviderSearchResponse,
    ProviderSearchMatch,
    ProviderServiceAssignmentRead,
    ProviderServiceAssignmentsUpdate,
)
from app.services.provider_service import ProviderService
from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/providers", tags=["providers"])

authorize_providers_read = permission_guard(["providers.read"])
authorize_providers_write = permission_guard(["providers.write"])
authorize_providers_approve = permission_guard(["providers.approve"])


@router.post("/public/search", response_model=ProviderSearchResponse)
async def public_provider_search(
    payload: ProviderSearchRequest,
    provider_service: ProviderService = Depends(get_provider_service),
) -> ProviderSearchResponse:
    providers, total, formatted, normalized = await provider_service.search_by_postcode(payload.postcode)
    provider_payload = [ProviderSearchMatch.model_validate(item) for item in providers]
    message = (
        f"We found {total} approved providers near {formatted}."
        if total
        else "We're expanding to this area. Leave your details and we'll notify you when new providers are live."
    )
    return ProviderSearchResponse(
        postcode=formatted,
        normalized_postcode=normalized,
        total_matches=total,
        message=message,
        providers=provider_payload,
    )


@router.get("/", response_model=PaginatedResult[ProviderProfileRead], dependencies=[Depends(authorize_providers_read)])
async def list_providers(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    onboarding_status: OnboardingStatusEnum | None = None,
    provider_type: ProviderTypeEnum | None = None,
    is_active: bool | None = None,
    provider_service: ProviderService = Depends(get_provider_service),
) -> PaginatedResult[ProviderProfileRead]:
    items, total = await provider_service.list_providers(
        onboarding_status=onboarding_status,
        provider_type=provider_type,
        is_active=is_active,
        page=page,
        page_size=page_size,
    )
    payload = [ProviderProfileRead.model_validate(item) for item in items]
    return paginate(payload, total, page, page_size)


@router.get("/me", response_model=ProviderProfileRead)
async def get_my_provider(
    current_user: User = Depends(get_current_user),
    provider_service: ProviderService = Depends(get_provider_service),
) -> ProviderProfileRead:
    provider = await provider_service.get_self_provider(current_user)
    return ProviderProfileRead.model_validate(provider)


@router.patch("/me", response_model=ProviderProfileRead)
async def update_my_provider(
    payload: ProviderProfileSelfUpdate,
    current_user: User = Depends(get_current_user),
    provider_service: ProviderService = Depends(get_provider_service),
) -> ProviderProfileRead:
    provider = await provider_service.update_self_provider(current_user, payload.model_dump(exclude_none=True))
    return ProviderProfileRead.model_validate(provider)


@router.get("/{provider_id}", response_model=ProviderProfileRead, dependencies=[Depends(authorize_providers_read)])
async def get_provider(
    provider_id: UUID, provider_service: ProviderService = Depends(get_provider_service)
) -> ProviderProfileRead:
    provider = await provider_service.get_provider(provider_id)
    return ProviderProfileRead.model_validate(provider)


@router.patch(
    "/{provider_id}",
    response_model=ProviderProfileRead,
    dependencies=[Depends(authorize_providers_write)],
)
async def update_provider(
    provider_id: UUID,
    payload: ProviderProfileAdminUpdate,
    provider_service: ProviderService = Depends(get_provider_service),
    current_user: User = Depends(get_current_user),
) -> ProviderProfileRead:
    data = payload.model_dump(exclude_none=True)
    provider = await provider_service.update_provider(provider_id, data, current_user.id)
    return ProviderProfileRead.model_validate(provider)


@router.post(
    "/{provider_id}/approve",
    response_model=ProviderProfileRead,
    status_code=status.HTTP_200_OK,
    dependencies=[Depends(authorize_providers_approve)],
)
async def approve_provider(
    provider_id: UUID,
    provider_service: ProviderService = Depends(get_provider_service),
    current_user: User = Depends(get_current_user),
) -> ProviderProfileRead:
    provider = await provider_service.change_status(
        provider_id, OnboardingStatusEnum.APPROVED, actor_user_id=current_user.id
    )
    return ProviderProfileRead.model_validate(provider)


@router.get(
    "/{provider_id}/services",
    response_model=list[ProviderServiceAssignmentRead],
    dependencies=[Depends(authorize_providers_write)],
)
async def list_provider_services(
    provider_id: UUID,
    provider_service: ProviderService = Depends(get_provider_service),
) -> list[ProviderServiceAssignmentRead]:
    assignments = await provider_service.list_service_assignments(provider_id)
    return [
        ProviderServiceAssignmentRead(
            id=assignment.id,
            service_id=assignment.service_id,
            is_active=assignment.is_active,
            status=assignment.status,
            custom_base_price=float(assignment.custom_base_price) if assignment.custom_base_price is not None else None,
            service_radius_km=assignment.service_radius_km,
            notes=assignment.notes,
            created_at=assignment.created_at,
        )
        for assignment in assignments
    ]


@router.put(
    "/{provider_id}/services",
    response_model=list[ProviderServiceAssignmentRead],
    dependencies=[Depends(authorize_providers_write)],
)
async def replace_provider_services(
    provider_id: UUID,
    payload: ProviderServiceAssignmentsUpdate,
    provider_service: ProviderService = Depends(get_provider_service),
    current_user: User = Depends(get_current_user),
) -> list[ProviderServiceAssignmentRead]:
    assignments_payload = [assignment.model_dump(exclude_none=True) for assignment in payload.assignments]
    assignments = await provider_service.replace_service_assignments(
        provider_id, assignments_payload, current_user.id
    )
    return [
        ProviderServiceAssignmentRead(
            id=assignment.id,
            service_id=assignment.service_id,
            is_active=assignment.is_active,
            status=assignment.status,
            custom_base_price=float(assignment.custom_base_price) if assignment.custom_base_price is not None else None,
            service_radius_km=assignment.service_radius_km,
            notes=assignment.notes,
            created_at=assignment.created_at,
        )
        for assignment in assignments
    ]


@router.post(
    "/{provider_id}/reject",
    response_model=ProviderProfileRead,
    dependencies=[Depends(authorize_providers_approve)],
)
async def reject_provider(
    provider_id: UUID,
    provider_service: ProviderService = Depends(get_provider_service),
    current_user: User = Depends(get_current_user),
) -> ProviderProfileRead:
    provider = await provider_service.change_status(
        provider_id, OnboardingStatusEnum.REJECTED, actor_user_id=current_user.id
    )
    return ProviderProfileRead.model_validate(provider)


@router.post(
    "/{provider_id}/suspend",
    response_model=ProviderProfileRead,
    dependencies=[Depends(authorize_providers_approve)],
)
async def suspend_provider(
    provider_id: UUID,
    provider_service: ProviderService = Depends(get_provider_service),
    current_user: User = Depends(get_current_user),
) -> ProviderProfileRead:
    provider = await provider_service.change_status(
        provider_id, OnboardingStatusEnum.SUSPENDED, actor_user_id=current_user.id
    )
    return ProviderProfileRead.model_validate(provider)
