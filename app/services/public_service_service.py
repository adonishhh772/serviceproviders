from decimal import Decimal
from typing import Iterable
from uuid import UUID

from app.repositories.provider_repository import ProviderRepository
from app.repositories.service_repository import ServiceRepository
from app.schemas.public_services import (
    CategoryOption,
    PostcodeServiceRequest,
    PostcodeServiceResponse,
    ServiceAvailability,
    ServiceCategoryGroup,
    ServiceDetailResponse,
    ServiceFAQPublic,
    ServicePricingTierPublic,
    ProviderSummary,
)
from app.models.provider import ProviderService as ProviderServiceModel
from app.utils.enums import BookingModeEnum


def _normalize_postcode(value: str) -> str:
    return "".join(value.upper().split())


def _format_postcode(value: str) -> str:
    if len(value) <= 3:
        return value
    return f"{value[:-3]} {value[-3:]}"


def _extract_outward(value: str) -> str:
    return value[:-3] if len(value) > 3 else value


def _format_price(value: Decimal | float | None) -> str:
    if value is None:
        return "Quote only"
    return f"From £{float(value):.0f}"


class PublicServiceService:
    def __init__(self, service_repo: ServiceRepository, provider_repo: ProviderRepository) -> None:
        self.service_repo = service_repo
        self.provider_repo = provider_repo
        self.session = service_repo.session

    async def search_services(self, payload: PostcodeServiceRequest) -> PostcodeServiceResponse:
        normalized = _normalize_postcode(payload.postcode)
        outward = _extract_outward(normalized)
        formatted = _format_postcode(normalized)

        if not outward:
            return PostcodeServiceResponse(
                postcode=formatted,
                supported=False,
                categories=[],
                available_categories=[],
            )

        services = await self.service_repo.list_services_by_postcode(
            postcode_outward=outward,
            category_slug=payload.category,
            booking_mode=payload.booking_mode,
            emergency_only=payload.emergency_only,
        )

        categories_map: dict[str, ServiceCategoryGroup] = {}
        for service in services:
            category = service.category
            category_key = category.slug
            if category_key not in categories_map:
                categories_map[category_key] = ServiceCategoryGroup(
                    id=category.slug,
                    name=category.name,
                    summary=category.summary or "",
                    services=[],
                )
            categories_map[category_key].services.append(
                ServiceAvailability(
                    id=str(service.id),
                    slug=service.slug,
                    title=service.name,
                    description=service.hero_copy or service.description or "",
                    starting_price=_format_price(service.minimum_price),
                    booking_mode=service.booking_mode,
                    is_same_day=service.is_same_day_available,
                    is_emergency=service.is_emergency_eligible,
                )
            )

        available_categories = [
            CategoryOption(id=category.id, name=category.name) for category in categories_map.values()
        ]

        return PostcodeServiceResponse(
            postcode=formatted,
            supported=len(categories_map) > 0,
            categories=list(categories_map.values()),
            available_categories=available_categories,
        )

    async def get_service_detail(self, category_slug: str, service_slug: str, postcode: str) -> ServiceDetailResponse:
        normalized = _normalize_postcode(postcode)
        outward = _extract_outward(normalized)
        formatted = _format_postcode(normalized)
        service = await self.service_repo.get_service_by_slugs(category_slug=category_slug, service_slug=service_slug)

        pricing = sorted(
            (
                ServicePricingTierPublic(
                    label=item.label,
                    description=item.description,
                    amount=item.amount,
                    sort_order=item.sort_order,
                )
                for item in service.pricing_tiers
            ),
            key=lambda tier: tier.sort_order,
        )

        faqs = sorted(
            (
                ServiceFAQPublic(
                    question=item.question,
                    answer=item.answer,
                    sort_order=item.sort_order,
                )
                for item in service.faqs
            ),
            key=lambda record: record.sort_order,
        )

        providers = self._filter_providers(service.provider_assignments, outward)

        return ServiceDetailResponse(
            postcode=formatted,
            normalized_postcode=normalized,
            category_id=str(service.category_id),
            category_slug=service.category.slug,
            category_name=service.category.name,
            service_id=str(service.id),
            service_slug=service.slug,
            service_name=service.name,
            hero_copy=service.hero_copy,
            long_description=service.long_description,
            availability_note=service.availability_note,
            booking_mode=service.booking_mode,
            default_duration_minutes=service.default_duration_minutes,
            starting_price=_format_price(service.minimum_price),
            pricing=pricing,
            faqs=faqs,
            providers=providers,
        )

    async def find_matching_provider_assignments(self, service_id: UUID, postcode: str) -> list[ProviderServiceModel]:
        normalized = _normalize_postcode(postcode)
        outward = _extract_outward(normalized)
        if not outward:
            return []
        service = await self.service_repo.get_service_with_providers(service_id)
        matches: list[ProviderServiceModel] = []
        for assignment in service.provider_assignments:
            provider = assignment.provider
            if not provider or not provider.is_active:
                continue
            provider_postcode = provider.base_postcode
            if not provider_postcode:
                continue
            provider_outward = _extract_outward(_normalize_postcode(provider_postcode))
            if provider_outward != outward:
                continue
            matches.append(assignment)
        return matches

    def _filter_providers(
        self, assignments: Iterable[ProviderServiceModel], outward: str
    ) -> list[ProviderSummary]:
        summaries: list[ProviderSummary] = []
        for assignment in assignments:
            provider = assignment.provider
            if not provider or not provider.is_active:
                continue
            provider_postcode = provider.base_postcode
            if outward and provider_postcode:
                provider_outward = _extract_outward(_normalize_postcode(provider_postcode))
                if provider_outward != outward:
                    continue
            summaries.append(
                ProviderSummary(
                    id=str(provider.id),
                    display_name=provider.display_name,
                    base_postcode=provider.base_postcode,
                    status=assignment.status,
                )
            )
        return summaries
