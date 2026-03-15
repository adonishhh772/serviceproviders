from types import SimpleNamespace
from uuid import uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_provider_service, get_rbac_service
from app.main import app as fastapi_app
from app.utils.enums import OnboardingStatusEnum, ProviderTypeEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "provider@example.com"
        self.full_name = "Provider"
        self.is_active = True
        from datetime import datetime

        now = datetime.utcnow()
        self.created_at = now
        self.updated_at = now


class AllowRBACService:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return True

    async def list_roles_for_user(self, user_id):  # pragma: no cover - unused in this suite
        return []


class DenyRBACService(AllowRBACService):
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return False


class DummyProviderService:
    def __init__(self) -> None:
        self.provider_id = uuid4()

    async def list_providers(self, **kwargs):  # noqa: D401
        provider = SimpleNamespace(
            id=self.provider_id,
            user_id=uuid4(),
            provider_type=ProviderTypeEnum.SOLE_PROVIDER,
            company_name=None,
            display_name="Provider",
            phone=None,
            onboarding_status=OnboardingStatusEnum.PENDING_REVIEW,
            bio=None,
            service_radius_km=None,
            base_postcode=None,
            is_active=True,
            created_at=None,
            updated_at=None,
        )
        return [provider], 1

    async def get_self_provider(self, user):
        return SimpleNamespace(
            id=self.provider_id,
            user_id=user.id,
            provider_type=ProviderTypeEnum.SOLE_PROVIDER,
            company_name=None,
            display_name="Provider",
            phone=None,
            onboarding_status=OnboardingStatusEnum.PENDING_REVIEW,
            bio=None,
            service_radius_km=None,
            base_postcode=None,
            is_active=True,
            created_at=None,
            updated_at=None,
        )

    async def update_self_provider(self, user, data):  # noqa: ARG002
        return await self.get_self_provider(user)


class DummyProviderServiceDenied(DummyProviderService):
    async def list_providers(self, **kwargs):  # noqa: D401, ARG002
        return [], 0


def setup_allow_overrides():
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: AllowRBACService()
    fastapi_app.dependency_overrides[get_provider_service] = lambda: DummyProviderService()


def test_admin_can_list_providers(client) -> None:
    setup_allow_overrides()

    response = client.get("/api/v1/providers")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total"] == 1


def test_provider_without_permission_cannot_list(client) -> None:
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: DenyRBACService()
    fastapi_app.dependency_overrides[get_provider_service] = lambda: DummyProviderServiceDenied()

    response = client.get("/api/v1/providers")

    assert response.status_code == status.HTTP_403_FORBIDDEN


def test_provider_can_update_self_profile(client) -> None:
    setup_allow_overrides()

    response = client.patch("/api/v1/providers/me", json={"display_name": "Updated"})

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["display_name"] == "Provider"
