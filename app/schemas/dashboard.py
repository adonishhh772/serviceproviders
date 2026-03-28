from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.job import JobSummary
from app.utils.enums import JobStatusEnum, OnboardingStatusEnum


class StatusCount(BaseModel):
    status: JobStatusEnum
    count: int


class AdminDashboardSummary(BaseModel):
    total_providers: int
    active_providers: int
    pending_provider_approvals: int
    total_jobs: int
    jobs_by_status: list[StatusCount]
    pending_quotes: int
    recent_jobs: list[JobSummary]


class ProviderJobCard(BaseModel):
    id: UUID
    title: str
    customer: str
    location: str
    window: str
    status: JobStatusEnum


class ProviderDashboardSummary(BaseModel):
    assigned_jobs: int
    active_jobs: int
    pending_quotes: int
    completed_jobs: int
    onboarding_status: OnboardingStatusEnum | None
    active_job_list: list[ProviderJobCard] = Field(default_factory=list)
    schedule: list[ProviderJobCard] = Field(default_factory=list)
