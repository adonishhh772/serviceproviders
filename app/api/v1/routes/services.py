from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import get_current_user, get_service_catalog_service, permission_guard
from app.models.user import User
from app.schemas.service import (
    ServiceCategoryCreate,
    ServiceCategoryRead,
    ServiceCreate,
    ServiceRead,
    ServiceUpdate,
)
from app.services.service_catalog_service import ServiceCatalogService
from app.utils.enums import BookingModeEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(tags=["services"])

authorize_services_manage = permission_guard(["services.manage"])


@router.get("/service-categories", response_model=list[ServiceCategoryRead])
async def list_categories(
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    is_active: bool | None = None,
) -> list[ServiceCategoryRead]:
    categories = await service_catalog.list_categories(is_active=is_active)
    return [ServiceCategoryRead.model_validate(cat) for cat in categories]


@router.post(
    "/service-categories",
    response_model=ServiceCategoryRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(authorize_services_manage)],
)
async def create_category(
    payload: ServiceCategoryCreate,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> ServiceCategoryRead:
    category = await service_catalog.create_category(
        name=payload.name, slug=payload.slug, is_active=payload.is_active, actor_user_id=current_user.id
    )
    return ServiceCategoryRead.model_validate(category)


@router.get("/services", response_model=PaginatedResult[ServiceRead])
async def list_services(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    category_id: UUID | None = None,
    category_slug: str | None = None,
    booking_mode: BookingModeEnum | None = None,
    is_active: bool | None = None,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
) -> PaginatedResult[ServiceRead]:
    items, total = await service_catalog.list_services(
        category_id=category_id,
        category_slug=category_slug,
        booking_mode=booking_mode,
        is_active=is_active,
        page=page,
        page_size=page_size,
    )
    payload = [ServiceRead.model_validate(item) for item in items]
    return paginate(payload, total, page, page_size)


@router.get("/services/{service_id}", response_model=ServiceRead)
async def get_service(
    service_id: UUID, service_catalog: ServiceCatalogService = Depends(get_service_catalog_service)
) -> ServiceRead:
    service = await service_catalog.get_service(service_id)
    return ServiceRead.model_validate(service)


@router.post(
    "/services",
    response_model=ServiceRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(authorize_services_manage)],
)
async def create_service(
    payload: ServiceCreate,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> ServiceRead:
    service = await service_catalog.create_service(payload.model_dump(exclude_none=True), actor_user_id=current_user.id)
    return ServiceRead.model_validate(service)


@router.patch(
    "/services/{service_id}",
    response_model=ServiceRead,
    dependencies=[Depends(authorize_services_manage)],
)
async def update_service(
    service_id: UUID,
    payload: ServiceUpdate,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> ServiceRead:
    service = await service_catalog.update_service(
        service_id, payload.model_dump(exclude_none=True), actor_user_id=current_user.id
    )
    return ServiceRead.model_validate(service)
