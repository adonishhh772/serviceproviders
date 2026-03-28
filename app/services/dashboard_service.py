from datetime import datetime
from uuid import UUID

from app.repositories.job_repository import JobRepository
from app.repositories.provider_repository import ProviderRepository
from app.repositories.quote_repository import QuoteRepository
from app.schemas.dashboard import AdminDashboardSummary, ProviderDashboardSummary, StatusCount, ProviderJobCard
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
        active_job_records = await self.job_repo.list_for_provider(provider_id, limit=5, statuses=active_statuses)
        active_job_list = [self._map_provider_job(job) for job in active_job_records]
        schedule = active_job_list[:3]
        return ProviderDashboardSummary(
            assigned_jobs=assigned_jobs,
            active_jobs=active_jobs,
            pending_quotes=pending_quotes,
            completed_jobs=completed_jobs,
            onboarding_status=onboarding_status,
            active_job_list=active_job_list,
            schedule=schedule,
        )

    def _map_provider_job(self, job) -> ProviderJobCard:
        title = job.service.name if getattr(job, "service", None) and job.service else "Service request"
        location_parts = [job.address_line or "", job.city or "", job.postcode or ""]
        location = ", ".join(part for part in location_parts if part).strip(", ")
        window = self._format_window(job.created_at)
        return ProviderJobCard(
            id=job.id,
            title=title,
            customer=job.customer_name,
            location=location or "Location TBD",
            window=window,
            status=job.status,
        )

    @staticmethod
    def _format_window(value: datetime | None) -> str:
        if not value:
            return "TBD"
        return value.strftime("%d %b · %H:%M")
