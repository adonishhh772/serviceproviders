from pydantic import BaseModel, EmailStr

from app.utils.enums import BookingModeEnum, JobStatusEnum


class ServiceAvailability(BaseModel):
    id: str
    slug: str
    title: str
    description: str
    starting_price: str
    booking_mode: BookingModeEnum
    is_same_day: bool | None = None
    is_emergency: bool | None = None


class ServiceCategoryGroup(BaseModel):
    id: str
    name: str
    summary: str
    services: list[ServiceAvailability]


class CategoryOption(BaseModel):
    id: str
    name: str


class PostcodeServiceRequest(BaseModel):
    postcode: str
    category: str | None = None
    booking_mode: BookingModeEnum | None = None
    emergency_only: bool = False


class PostcodeServiceResponse(BaseModel):
    postcode: str
    supported: bool
    categories: list[ServiceCategoryGroup]
    available_categories: list[CategoryOption]


class ServicePricingTierPublic(BaseModel):
    label: str
    description: str | None = None
    amount: str | None = None
    sort_order: int = 0


class ServiceFAQPublic(BaseModel):
    question: str
    answer: str
    sort_order: int = 0


class ProviderSummary(BaseModel):
    id: str
    display_name: str | None = None
    base_postcode: str | None = None
    status: str | None = None


class ServiceDetailResponse(BaseModel):
    postcode: str
    normalized_postcode: str
    category_id: str
    category_slug: str
    category_name: str
    service_id: str
    service_slug: str
    service_name: str
    default_duration_minutes: int | None = None
    hero_copy: str | None = None
    long_description: str | None = None
    availability_note: str | None = None
    booking_mode: BookingModeEnum
    starting_price: str
    pricing: list[ServicePricingTierPublic]
    faqs: list[ServiceFAQPublic]
    providers: list[ProviderSummary]


class ServiceBookingRequest(BaseModel):
    customer_name: str
    customer_email: EmailStr | None = None
    customer_phone: str | None = None
    postcode: str
    address_line: str
    city: str | None = None
    description: str | None = None


class ServiceBookingResponse(BaseModel):
    job_id: str
    status: JobStatusEnum
    message: str
