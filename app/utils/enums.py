from enum import Enum


class RoleEnum(str, Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    ADMIN = "ADMIN"
    PROVIDER = "PROVIDER"
    BUSINESS = "BUSINESS"
    USER = "USER"


class PermissionEnum(str, Enum):
    DASHBOARD_READ_ADMIN = "dashboard.read_admin"
    DASHBOARD_READ_PROVIDER = "dashboard.read_provider"
    PROVIDERS_READ = "providers.read"
    PROVIDERS_WRITE = "providers.write"
    PROVIDERS_APPROVE = "providers.approve"
    SERVICES_READ = "services.read"
    SERVICES_MANAGE = "services.manage"
    JOBS_READ_ALL = "jobs.read_all"
    JOBS_READ_OWN = "jobs.read_own"
    JOBS_ASSIGN = "jobs.assign"
    JOBS_UPDATE_STATUS = "jobs.update_status"
    QUOTES_READ_ALL = "quotes.read_all"
    QUOTES_READ_OWN = "quotes.read_own"
    QUOTES_CREATE = "quotes.create"
    QUOTES_UPDATE_OWN = "quotes.update_own"
    RBAC_MANAGE = "rbac.manage"


class ProviderTypeEnum(str, Enum):
    COMPANY = "company"
    SOLE_PROVIDER = "sole_provider"


class OnboardingStatusEnum(str, Enum):
    PENDING_REVIEW = "pending_review"
    APPROVED = "approved"
    REJECTED = "rejected"
    SUSPENDED = "suspended"


class BookingModeEnum(str, Enum):
    INSTANT_BOOK = "instant_book"
    GUIDED_ESTIMATE = "guided_estimate"
    QUOTE_REQUIRED = "quote_required"


class PricingModeEnum(str, Enum):
    FIXED = "fixed"
    HOURLY = "hourly"
    FIXED_PLUS_OVERAGE = "fixed_plus_overage"
    QUOTE_BASED = "quote_based"
    INSPECTION_FEE = "inspection_fee"


class JobStatusEnum(str, Enum):
    REQUEST_RECEIVED = "request_received"
    MATCHING = "matching"
    QUOTE_PENDING = "quote_pending"
    QUOTE_SUBMITTED = "quote_submitted"
    QUOTE_ACCEPTED = "quote_accepted"
    PROVIDER_ASSIGNED = "provider_assigned"
    ON_THE_WAY = "on_the_way"
    ARRIVED = "arrived"
    JOB_STARTED = "job_started"
    PAUSED = "paused"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class QuoteStatusEnum(str, Enum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    EXPIRED = "expired"
    WITHDRAWN = "withdrawn"


class NotificationTypeEnum(str, Enum):
    PROVIDER_STATUS = "provider_status"
    JOB_ASSIGNMENT = "job_assignment"
    QUOTE_STATUS = "quote_status"
    JOB_STATUS = "job_status"
    JOB_REQUEST = "job_request"
    JOB_MESSAGE = "job_message"


class JobMessageChannelEnum(str, Enum):
    PROVIDER = "provider"
    SUPPORT = "support"
