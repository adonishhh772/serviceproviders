from uuid import UUID

from app.repositories.job_repository import JobRepository
from app.repositories.provider_repository import ProviderRepository
from app.repositories.quote_repository import QuoteRepository
from app.schemas.dashboard import AdminDashboardSummary, ProviderDashboardSummary, StatusCount
from app.schemas.job import JobSummary
from app.utils.enums import JobStatusEnum, OnboardingStatusEnum, QuoteStatusEnum


class DashboardService:
    def __init__(
        self,
        provider_repo: ProviderRepository,
        job_repo: JobRepository,
        quote_repo: QuoteRepository,
    ) -> None:
        self.provider_repo = provider_repo
        self.job_repo = job_repo
        self.quote_repo = quote_repo

    async def get_admin_summary(self) -> AdminDashboardSummary:
        total_providers = await self.provider_repo.count_all()
        active_providers = await self.provider_repo.count_active()
        pending_provider_approvals = await self.provider_repo.count_pending_approvals()
        total_jobs = await self.job_repo.count_all()
        jobs_by_status_rows = await self.job_repo.count_by_status()
        jobs_by_status = [StatusCount(status=row[0], count=row[1]) for row in jobs_by_status_rows]
        pending_quotes = await self.quote_repo.count_pending_quotes()
        recent_jobs_models = await self.job_repo.recent_jobs()
        recent_jobs = [
            JobSummary(id=job.id, customer_name=job.customer_name, status=job.status, created_at=job.created_at)
            for job in recent_jobs_models
        ]
        return AdminDashboardSummary(
            total_providers=total_providers,
            active_providers=active_providers,
            pending_provider_approvals=pending_provider_approvals,
            total_jobs=total_jobs,
            jobs_by_status=jobs_by_status,
            pending_quotes=pending_quotes,
            recent_jobs=recent_jobs,
        )

    async def get_provider_summary(self, *, provider_id: UUID) -> ProviderDashboardSummary:
        assigned_jobs = await self.job_repo.count_for_provider(provider_id)
        active_statuses = [s for s in JobStatusEnum if s not in {JobStatusEnum.COMPLETED, JobStatusEnum.CANCELLED}]
        active_jobs = await self.job_repo.count_for_provider(provider_id, statuses=active_statuses)
        completed_jobs = await self.job_repo.count_for_provider(provider_id, statuses=[JobStatusEnum.COMPLETED])
        pending_quotes = await self.quote_repo.count_for_provider(provider_id, statuses=[QuoteStatusEnum.SUBMITTED])
        provider = await self.provider_repo.get(provider_id)
        onboarding_status = provider.onboarding_status if provider else OnboardingStatusEnum.PENDING_REVIEW
        return ProviderDashboardSummary(
            assigned_jobs=assigned_jobs,
            active_jobs=active_jobs,
            pending_quotes=pending_quotes,
            completed_jobs=completed_jobs,
            onboarding_status=onboarding_status,
        )
