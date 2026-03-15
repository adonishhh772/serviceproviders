from types import SimpleNamespace
from uuid import uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_rbac_service, get_service_catalog_service
from app.main import app as fastapi_app
from app.utils.enums import BookingModeEnum, PricingModeEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "admin@example.com"
        self.full_name = "Admin"
        self.is_active = True


class AllowRBACService:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return True


class DenyRBACService(AllowRBACService):
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return False


class DummyServiceCatalog:
    async def list_categories(self, **kwargs):  # noqa: D401, ARG002
        return [SimpleNamespace(id=uuid4(), name="Plumbing", slug="plumbing", is_active=True, created_at=None, updated_at=None)]

    async def create_category(self, **kwargs):  # noqa: D401, ARG002
        return SimpleNamespace(id=uuid4(), name="Plumbing", slug="plumbing", is_active=True, created_at=None, updated_at=None)

    async def list_services(self, **kwargs):  # noqa: D401, ARG002
        service = SimpleNamespace(
            id=uuid4(),
            category_id=uuid4(),
            name="Pipe Fix",
            slug="pipe-fix",
            description=None,
            booking_mode=BookingModeEnum.GUIDED_ESTIMATE,
            pricing_mode=PricingModeEnum.QUOTE_BASED,
            default_duration_minutes=None,
            minimum_price=None,
            is_emergency_eligible=False,
            is_active=True,
            created_at=None,
            updated_at=None,
        )
        return [service], 1

    async def create_service(self, data):  # noqa: ARG002
        return SimpleNamespace(
            id=uuid4(),
            category_id=uuid4(),
            name="Pipe Fix",
            slug="pipe-fix",
            description=None,
            booking_mode=BookingModeEnum.GUIDED_ESTIMATE,
            pricing_mode=PricingModeEnum.QUOTE_BASED,
            default_duration_minutes=None,
            minimum_price=None,
            is_emergency_eligible=False,
            is_active=True,
            created_at=None,
            updated_at=None,
        )

    async def get_service(self, service_id):  # noqa: ARG002
        return SimpleNamespace(
            id=service_id,
            category_id=uuid4(),
            name="Pipe Fix",
            slug="pipe-fix",
            description=None,
            booking_mode=BookingModeEnum.GUIDED_ESTIMATE,
            pricing_mode=PricingModeEnum.QUOTE_BASED,
            default_duration_minutes=None,
            minimum_price=None,
            is_emergency_eligible=False,
            is_active=True,
            created_at=None,
            updated_at=None,
        )

    async def update_service(self, service_id, data):  # noqa: ARG002
        return await self.get_service(service_id)


def setup_service_overrides(rbac_service):
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_service_catalog_service] = lambda: DummyServiceCatalog()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: rbac_service


def test_can_list_services_without_permissions(client) -> None:
    setup_service_overrides(AllowRBACService())

    response = client.get("/api/v1/services")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total"] == 1


def test_cannot_create_service_without_permission(client) -> None:
    setup_service_overrides(DenyRBACService())

    payload = {
        "category_id": str(uuid4()),
        "name": "Pipe Fix",
    }
    response = client.post("/api/v1/services", json=payload)

    assert response.status_code == status.HTTP_403_FORBIDDEN
