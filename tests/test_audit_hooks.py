from types import SimpleNamespace
from uuid import UUID, uuid4

import pytest

from app.services.job_service import JobService
from app.services.quote_service import QuoteService
from app.utils.enums import JobStatusEnum, NotificationTypeEnum, QuoteStatusEnum


class StubSession:
    async def commit(self):
        return None

    async def refresh(self, obj):  # noqa: ARG002
        return None


class StubJobRepo:
    def __init__(self) -> None:
        self.session = StubSession()
        self.job = SimpleNamespace(
            id=uuid4(),
            status=JobStatusEnum.MATCHING,
            assigned_provider_id=None,
            service_id=uuid4(),
            customer_user_id=uuid4(),
        )

    async def list_jobs(self, **kwargs):  # noqa: D401, ARG002
        return [], 0

    async def get(self, job_id):  # noqa: ARG002
        return self.job

    async def create(self, data):  # noqa: D401
        self.job.__dict__.update(data)
        return self.job

    async def save(self, job, data):  # noqa: ARG002
        job.__dict__.update(data)
        return job

    async def assign_provider(self, job, provider_id):  # noqa: ARG002
        job.assigned_provider_id = provider_id
        return job

    async def add_status_history(self, **kwargs):  # noqa: D401, ARG002
        return None

    async def count_for_provider(self, provider_id, statuses=None):  # noqa: ARG002
        return 0

    async def recent_jobs(self, limit=5):  # noqa: ARG002
        return []


class StubProviderRepo:
    def __init__(self) -> None:
        self.provider = SimpleNamespace(id=uuid4(), user_id=uuid4(), display_name="Test Provider", company_name="Test Provider")

    async def get(self, provider_id):  # noqa: ARG002
        return self.provider

    async def get_by_user_id(self, user_id):  # noqa: ARG002
        return self.provider

    async def list_providers(self, **kwargs):  # noqa: ARG002
        return [], 0


class StubQuoteRepo:
    def __init__(self) -> None:
        self.session = StubSession()
        self.quote = SimpleNamespace(
            id=uuid4(),
            job_id=uuid4(),
            provider_id=uuid4(),
            status=QuoteStatusEnum.DRAFT,
        )

    async def list_quotes(self, **kwargs):  # noqa: ARG002
        return [], 0

    async def get(self, quote_id):  # noqa: ARG002
        return self.quote

    async def create(self, data):  # noqa: ARG002
        self.quote.__dict__.update(data)
        return self.quote

    async def save(self, quote, data):  # noqa: ARG002
        quote.__dict__.update(data)
        return quote

    async def add_status_history(self, **kwargs):  # noqa: ARG002
        return None


class StubAuditService:
    def __init__(self) -> None:
        self.actions: list[str] = []

    async def log_action(self, *, actor_user_id, action, entity_type, entity_id=None, metadata=None, commit=False):  # noqa: ARG002
        self.actions.append(action)


class StubNotificationService:
    def __init__(self) -> None:
        self.notifications: list[NotificationTypeEnum] = []

    async def list_notifications(self, **kwargs):  # noqa: ARG002
        return [], 0

    async def mark_as_read(self, **kwargs):  # noqa: ARG002
        return None

    async def mark_all_as_read(self, **kwargs):  # noqa: ARG002
        return 0

    async def create_notification(
        self,
        *,
        user_id: UUID,
        title: str,
        message: str,
        notif_type: NotificationTypeEnum,
        related_entity_type: str | None = None,
        related_entity_id: str | None = None,
        commit: bool = False,
    ) -> None:  # noqa: ARG002
        self.notifications.append(notif_type)


@pytest.mark.asyncio
async def test_job_status_update_logs_and_notifies() -> None:
    audit = StubAuditService()
    notifications = StubNotificationService()
    job_service = JobService(StubJobRepo(), StubProviderRepo(), audit_service=audit, notification_service=notifications)
    job_service.job_repo.job.assigned_provider_id = job_service.provider_repo.provider.id

    await job_service.update_status(
        job_id=job_service.job_repo.job.id,
        new_status=JobStatusEnum.QUOTE_PENDING,
        changed_by=uuid4(),
        note=None,
    )

    assert "job.status.update" in audit.actions
    assert NotificationTypeEnum.JOB_STATUS in notifications.notifications


@pytest.mark.asyncio
async def test_quote_submit_logs() -> None:
    audit = StubAuditService()
    notifications = StubNotificationService()
    quote_service = QuoteService(
        quote_repo=StubQuoteRepo(),
        audit_service=audit,
        notification_service=notifications,
        provider_repo=StubProviderRepo(),
    )
    provider = SimpleNamespace(id=quote_service.quote_repo.quote.provider_id, user_id=uuid4())

    await quote_service.submit_quote(quote_service.quote_repo.quote.id, provider)

    assert "quote.submit" in audit.actions
    assert NotificationTypeEnum.QUOTE_STATUS in notifications.notifications
