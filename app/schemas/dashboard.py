from pydantic import BaseModel
from typing import List
from uuid import UUID
from datetime import datetime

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


class ProviderDashboardSummary(BaseModel):
    assigned_jobs: int
    active_jobs: int
    pending_quotes: int
    completed_jobs: int
    onboarding_status: OnboardingStatusEnum | None
