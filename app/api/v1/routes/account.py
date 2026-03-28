from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, get_job_service
from app.models.job import Job
from app.models.user import User
from app.schemas.account import (
    BookingCancelRequest,
    BookingRescheduleRequest,
    CustomerBookingDetail,
    CustomerBookingProviderInfo,
    CustomerBookingRead,
    CustomerBookingServiceInfo,
    CustomerBookingTimelineEntry,
)
from app.services.job_service import JobService
from app.utils.enums import OnboardingStatusEnum, PricingModeEnum

router = APIRouter(prefix="/account", tags=["account"])


@router.get("/bookings", response_model=list[CustomerBookingRead])
async def list_customer_bookings(
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> list[CustomerBookingRead]:
    jobs = await job_service.get_customer_bookings(user_id=current_user.id)
    return [
        CustomerBookingRead(
            id=job.id,
            service_name=job.service.name if job.service else "Service request",
            status=job.status,
            created_at=job.created_at,
            postcode=job.postcode,
            scheduled_start=job.scheduled_start,
            scheduled_end=job.scheduled_end,
        )
        for job in jobs
    ]


@router.get("/bookings/{booking_id}", response_model=CustomerBookingDetail)
async def get_customer_booking(
    booking_id: UUID,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
    ) -> CustomerBookingDetail:
    job = await job_service.get_customer_booking_detail(booking_id=booking_id, user_id=current_user.id)
    return _build_customer_booking_detail(job)


@router.post("/bookings/{booking_id}/reschedule", response_model=CustomerBookingDetail)
async def reschedule_customer_booking(
    booking_id: UUID,
    payload: BookingRescheduleRequest,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> CustomerBookingDetail:
    job = await job_service.customer_reschedule_booking(
        booking_id=booking_id,
        user_id=current_user.id,
        scheduled_start=payload.scheduled_start,
        scheduled_end=payload.scheduled_end,
        note=payload.note,
    )
    return _build_customer_booking_detail(job)


@router.post("/bookings/{booking_id}/cancel", response_model=CustomerBookingDetail)
async def cancel_customer_booking(
    booking_id: UUID,
    payload: BookingCancelRequest,
    current_user: User = Depends(get_current_user),
    job_service: JobService = Depends(get_job_service),
) -> CustomerBookingDetail:
    job = await job_service.customer_cancel_booking(
        booking_id=booking_id,
        user_id=current_user.id,
        reason=payload.reason,
    )
    return _build_customer_booking_detail(job)


def _build_customer_booking_detail(job: Job) -> CustomerBookingDetail:
    service = job.service
    provider = job.assigned_provider
    service_info = CustomerBookingServiceInfo(
        id=service.id if service else job.service_id,
        name=service.name if service else "Service request",
        category=service.category.name if service and service.category else None,
        description=service.description if service else None,
        booking_mode=service.booking_mode if service else job.booking_mode,
        pricing_mode=service.pricing_mode if service else PricingModeEnum.QUOTE_BASED,
        minimum_price=float(service.minimum_price) if service and service.minimum_price is not None else None,
    )
    provider_info = (
        CustomerBookingProviderInfo(
            id=provider.id,
            display_name=provider.display_name or provider.company_name or "Assigned provider",
            company_name=provider.company_name,
            phone=provider.phone,
            base_postcode=provider.base_postcode,
            is_verified=provider.onboarding_status == OnboardingStatusEnum.APPROVED,
        )
        if provider
        else None
    )
    timeline = [
        CustomerBookingTimelineEntry(
            id=entry.id,
            status=entry.new_status,
            note=entry.note,
            created_at=entry.created_at,
        )
        for entry in job.status_history
    ]
    return CustomerBookingDetail(
        id=job.id,
        service_name=service.name if service else "Service request",
        status=job.status,
        created_at=job.created_at,
        postcode=job.postcode,
        address_line=job.address_line,
        city=job.city,
        description=job.description,
        booking_mode=job.booking_mode,
        estimated_duration_minutes=job.estimated_duration_minutes,
        customer_name=job.customer_name,
        customer_email=job.customer_email,
        customer_phone=job.customer_phone,
        service=service_info,
        provider=provider_info,
        timeline=timeline,
        scheduled_start=job.scheduled_start,
        scheduled_end=job.scheduled_end,
        provider_messaging_enabled=job.provider_messaging_enabled,
    )
