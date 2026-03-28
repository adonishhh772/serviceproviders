from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from app.core.dependencies import (
    get_current_user,
    get_job_service,
    get_notification_service,
    get_public_service_service,
    get_service_catalog_service,
    get_user_repository,
    permission_guard,
)
from app.models.user import User
from app.schemas.service import (
    ServiceCategoryCreate,
    ServiceCategoryRead,
    ServiceCoverageRead,
    ServiceCoverageUpdate,
    ServiceCreate,
    ServiceFAQInput,
    ServiceFAQRead,
    ServicePricingTierInput,
    ServicePricingTierRead,
    ServiceRead,
    ServiceUpdate,
)
from app.schemas.public_services import (
    PostcodeServiceRequest,
    PostcodeServiceResponse,
    ServiceBookingRequest,
    ServiceBookingResponse,
    ServiceDetailResponse,
)
from app.repositories.user_repository import UserRepository
from app.services.job_service import JobService
from app.services.notification_service import NotificationService
from app.services.public_service_service import PublicServiceService
from app.services.service_catalog_service import ServiceCatalogService
from app.utils.enums import BookingModeEnum, NotificationTypeEnum
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(tags=["services"])

authorize_services_manage = permission_guard(["services.manage"])


@router.post("/public/services/search", response_model=PostcodeServiceResponse)
async def search_public_services(
    payload: PostcodeServiceRequest,
    public_service: PublicServiceService = Depends(get_public_service_service),
) -> PostcodeServiceResponse:
    return await public_service.search_services(payload)


@router.get("/public/services/{category_slug}/{service_slug}", response_model=ServiceDetailResponse)
async def get_public_service_detail(
    category_slug: str,
    service_slug: str,
    postcode: str,
    public_service: PublicServiceService = Depends(get_public_service_service),
) -> ServiceDetailResponse:
    return await public_service.get_service_detail(category_slug, service_slug, postcode)


@router.post(
    "/public/services/{service_id}/book",
    response_model=ServiceBookingResponse,
    status_code=status.HTTP_201_CREATED,
)
async def book_public_service(
    service_id: UUID,
    payload: ServiceBookingRequest,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    job_service: JobService = Depends(get_job_service),
    public_service: PublicServiceService = Depends(get_public_service_service),
    notification_service: NotificationService = Depends(get_notification_service),
    user_repo: UserRepository = Depends(get_user_repository),
) -> ServiceBookingResponse:
    service = await service_catalog.get_service(service_id)
    existing_user = None
    if payload.customer_email:
        existing_user = await user_repo.get_by_email(payload.customer_email)
    job = await job_service.create_job(
        {
            "customer_name": payload.customer_name,
            "customer_email": payload.customer_email,
            "customer_phone": payload.customer_phone,
            "postcode": payload.postcode.strip().upper(),
            "address_line": payload.address_line,
            "city": payload.city,
            "service_id": service_id,
            "description": payload.description,
            "booking_mode": service.booking_mode,
            "estimated_duration_minutes": service.default_duration_minutes,
            "customer_user_id": existing_user.id if existing_user else None,
        }
    )
    matching_assignments = await public_service.find_matching_provider_assignments(service_id, payload.postcode)
    notified_user_ids: set[UUID] = set()
    for assignment in matching_assignments:
        provider = assignment.provider
        if not provider or not provider.user_id:
            continue
        if provider.user_id in notified_user_ids:
            continue
        await notification_service.create_notification(
            user_id=provider.user_id,
            title="New booking request",
            message=f"{payload.customer_name} requested {service.name} in {payload.postcode.strip().upper()}",
            notif_type=NotificationTypeEnum.JOB_REQUEST,
            related_entity_type="job",
            related_entity_id=str(job.id),
        )
        notified_user_ids.add(provider.user_id)

    admin_user_ids = await user_repo.list_user_ids_with_permissions(["jobs.read_all"])
    for admin_id in admin_user_ids:
        if admin_id in notified_user_ids:
            continue
        await notification_service.create_notification(
            user_id=admin_id,
            title="New booking request",
            message=f"{payload.customer_name} requested {service.name} in {payload.postcode.strip().upper()}",
            notif_type=NotificationTypeEnum.JOB_REQUEST,
            related_entity_type="job",
            related_entity_id=str(job.id),
        )
        notified_user_ids.add(admin_id)

    if notified_user_ids:
        await notification_service.session.commit()
    return ServiceBookingResponse(job_id=str(job.id), status=job.status, message="Booking request received")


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
        name=payload.name,
        slug=payload.slug,
        summary=payload.summary,
        is_active=payload.is_active,
        actor_user_id=current_user.id,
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


@router.delete(
    "/services/{service_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(authorize_services_manage)],
)
async def delete_service(
    service_id: UUID,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> None:
    await service_catalog.delete_service(service_id, actor_user_id=current_user.id)


@router.get(
    "/services/{service_id}/coverage",
    response_model=list[ServiceCoverageRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def list_service_coverages(
    service_id: UUID, service_catalog: ServiceCatalogService = Depends(get_service_catalog_service)
) -> list[ServiceCoverageRead]:
    coverages = await service_catalog.get_service_coverages(service_id)
    return [ServiceCoverageRead(postcode_outward=item.postcode_outward) for item in coverages]


@router.put(
    "/services/{service_id}/coverage",
    response_model=list[ServiceCoverageRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def replace_service_coverages(
    service_id: UUID,
    payload: ServiceCoverageUpdate,
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> list[ServiceCoverageRead]:
    coverages = await service_catalog.replace_service_coverages(
        service_id, payload.postcode_outwards, actor_user_id=current_user.id
    )
    return [ServiceCoverageRead(postcode_outward=item.postcode_outward) for item in coverages]


@router.get(
    "/services/{service_id}/pricing-tiers",
    response_model=list[ServicePricingTierRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def list_pricing_tiers(
    service_id: UUID, service_catalog: ServiceCatalogService = Depends(get_service_catalog_service)
) -> list[ServicePricingTierRead]:
    tiers = await service_catalog.get_pricing_tiers(service_id)
    return [ServicePricingTierRead.model_validate(item) for item in tiers]


@router.put(
    "/services/{service_id}/pricing-tiers",
    response_model=list[ServicePricingTierRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def replace_pricing_tiers(
    service_id: UUID,
    payload: list[ServicePricingTierInput],
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> list[ServicePricingTierRead]:
    tiers = await service_catalog.replace_pricing_tiers(
        service_id, [item.model_dump() for item in payload], actor_user_id=current_user.id
    )
    return [ServicePricingTierRead.model_validate(item) for item in tiers]


@router.get(
    "/services/{service_id}/faqs",
    response_model=list[ServiceFAQRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def list_service_faqs(
    service_id: UUID, service_catalog: ServiceCatalogService = Depends(get_service_catalog_service)
) -> list[ServiceFAQRead]:
    faqs = await service_catalog.get_faqs(service_id)
    return [ServiceFAQRead.model_validate(item) for item in faqs]


@router.put(
    "/services/{service_id}/faqs",
    response_model=list[ServiceFAQRead],
    dependencies=[Depends(authorize_services_manage)],
)
async def replace_service_faqs(
    service_id: UUID,
    payload: list[ServiceFAQInput],
    service_catalog: ServiceCatalogService = Depends(get_service_catalog_service),
    current_user: User = Depends(get_current_user),
) -> list[ServiceFAQRead]:
    faqs = await service_catalog.replace_faqs(
        service_id, [item.model_dump() for item in payload], actor_user_id=current_user.id
    )
    return [ServiceFAQRead.model_validate(item) for item in faqs]
