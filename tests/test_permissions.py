from uuid import UUID, uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_rbac_service
from app.main import app as fastapi_app


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "dummy@example.com"
        self.full_name = "Dummy User"
        self.is_active = True
        from datetime import datetime

        now = datetime.utcnow()
        self.created_at = now
        self.updated_at = now


class AllowRBACService:
    async def user_has_permissions(self, user_id: UUID, permissions: list[str]) -> bool:  # noqa: ARG002
        return True

    async def list_roles(self):  # noqa: D401
        class Role:
            def __init__(self) -> None:
                self.id = uuid4()
                self.name = "ADMIN"
                self.description = "Administrator"

        return [Role()]

    async def commit(self) -> None:  # pragma: no cover - no-op
        return None


class DenyRBACService(AllowRBACService):
    async def user_has_permissions(self, user_id: UUID, permissions: list[str]) -> bool:  # noqa: ARG002
        return False


def test_rbac_route_allows_when_permission_granted(client) -> None:
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: AllowRBACService()

    response = client.get("/api/v1/rbac/roles")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()[0]["name"] == "ADMIN"


def test_rbac_route_denies_without_permission(client) -> None:
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: DenyRBACService()

    response = client.get("/api/v1/rbac/roles")

    assert response.status_code == status.HTTP_403_FORBIDDEN
