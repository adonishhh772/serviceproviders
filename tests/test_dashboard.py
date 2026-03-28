from datetime import datetime
from uuid import uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_dashboard_service, get_provider_service, get_rbac_service
from app.main import app as fastapi_app
from app.schemas.dashboard import AdminDashboardSummary, ProviderDashboardSummary, StatusCount
from app.schemas.job import JobSummary
from app.utils.enums import JobStatusEnum, OnboardingStatusEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "user@example.com"
        self.full_name = "User"
        self.is_active = True


class AllowDashboardRBAC:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return True

    async def user_has_any_permission(self, user_id, permissions):  # noqa: ARG002
        return True


class DummyProviderService:
    async def get_self_provider(self, user):  # noqa: ARG002
        return type("Provider", (), {"id": uuid4(), "onboarding_status": OnboardingStatusEnum.APPROVED})()


class DummyDashboardService:
    async def get_admin_summary(self):
        return AdminDashboardSummary(
            total_providers=10,
            active_providers=8,
            pending_provider_approvals=2,
            total_jobs=20,
            jobs_by_status=[StatusCount(status=JobStatusEnum.MATCHING, count=5)],
            pending_quotes=3,
            recent_jobs=[JobSummary(id=uuid4(), customer_name="Jane", status=JobStatusEnum.MATCHING, created_at=datetime.utcnow())],
        )

    async def get_provider_summary(self, provider_id):  # noqa: ARG002
        return ProviderDashboardSummary(
            assigned_jobs=3,
            active_jobs=2,
            pending_quotes=1,
            completed_jobs=5,
            onboarding_status=OnboardingStatusEnum.APPROVED,
            active_job_list=[],
            schedule=[],
        )


def setup_dashboard_overrides():
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_dashboard_service] = lambda: DummyDashboardService()
    fastapi_app.dependency_overrides[get_provider_service] = lambda: DummyProviderService()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: AllowDashboardRBAC()


def test_admin_dashboard(client) -> None:
    setup_dashboard_overrides()

    response = client.get("/api/v1/dashboard/admin")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total_providers"] == 10


def test_provider_dashboard(client) -> None:
    setup_dashboard_overrides()

    response = client.get("/api/v1/dashboard/provider")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["assigned_jobs"] == 3
