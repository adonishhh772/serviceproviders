from types import SimpleNamespace
from uuid import UUID, uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_job_service, get_provider_service, get_rbac_service
from app.main import app as fastapi_app
from app.utils.enums import JobStatusEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "admin@example.com"
        self.full_name = "Admin"
        self.is_active = True


class DummyProvider:
    def __init__(self, provider_id: UUID | None = None) -> None:
        self.id = provider_id or uuid4()
        self.user_id = uuid4()
        self.onboarding_status = "approved"


class AllowAllRBAC:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return True

    async def user_has_any_permission(self, user_id, permissions):  # noqa: ARG002
        return True


class ProviderRBAC(AllowAllRBAC):
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        if permissions == ["jobs.read_all"]:
            return False
        return True


class DummyProviderService:
    def __init__(self, provider: DummyProvider | None = None) -> None:
        self.provider = provider or DummyProvider()

    async def get_self_provider(self, user):  # noqa: ARG002
        return self.provider


class DummyJobService:
    def __init__(self) -> None:
        self.job = SimpleNamespace(
            id=uuid4(),
            customer_name="Jane",
            customer_email=None,
            customer_phone=None,
            postcode="12345",
            address_line="1 Test St",
            city="Testville",
            service_id=uuid4(),
            description=None,
            booking_mode="guided_estimate",
            status=JobStatusEnum.MATCHING,
            assigned_provider_id=None,
            estimated_duration_minutes=None,
            created_by_user_id=None,
            created_at=None,
            updated_at=None,
        )
        self.last_filters = {}

    async def list_jobs(self, **kwargs):  # noqa: D401
        self.last_filters = kwargs
        return [self.job], 1

    async def get_job(self, job_id):  # noqa: ARG002
        return self.job

    async def ensure_provider_access(self, job, provider):  # noqa: ARG002
        if job.assigned_provider_id and job.assigned_provider_id != provider.id:
            from app.core.exceptions import AuthorizationException

            raise AuthorizationException()

    async def update_status(self, **kwargs):  # noqa: ARG002
        self.job.status = kwargs["new_status"]
        return self.job

    async def create_job(self, data):  # noqa: ARG002
        return self.job

    async def assign_provider(self, job_id, provider_id, changed_by):  # noqa: ARG002
        self.job.assigned_provider_id = provider_id
        self.job.status = JobStatusEnum.PROVIDER_ASSIGNED
        return self.job


def setup_common(job_service=None, provider_service=None, rbac=None):
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_job_service] = lambda: job_service or DummyJobService()
    fastapi_app.dependency_overrides[get_provider_service] = lambda: provider_service or DummyProviderService()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: rbac or AllowAllRBAC()


def test_admin_can_list_jobs(client) -> None:
    job_service = DummyJobService()
    setup_common(job_service=job_service)

    response = client.get("/api/v1/jobs")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total"] == 1


def test_provider_cannot_access_other_job(client) -> None:
    job_service = DummyJobService()
    provider = DummyProvider(provider_id=uuid4())
    job_service.job.assigned_provider_id = uuid4()
    setup_common(job_service=job_service, provider_service=DummyProviderService(provider), rbac=ProviderRBAC())

    response = client.get(f"/api/v1/jobs/{job_service.job.id}")

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_assign_provider_updates_status(client) -> None:
    job_service = DummyJobService()
    setup_common(job_service=job_service)

    payload = {"provider_id": str(uuid4())}
    response = client.post(f"/api/v1/jobs/{job_service.job.id}/assign-provider", json=payload)

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == JobStatusEnum.PROVIDER_ASSIGNED
