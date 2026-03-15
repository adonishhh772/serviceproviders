from datetime import datetime
from uuid import uuid4

from fastapi import status

from app.core.dependencies import get_audit_log_service, get_current_user, get_rbac_service
from app.main import app as fastapi_app
from app.schemas.audit_log import AuditLogRead
from app.utils.pagination import PaginatedResult


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "admin@example.com"
        self.full_name = "Admin"
        self.is_active = True


class DummyAuditService:
    async def list_logs(self, action, entity_type, actor_user_id, page, page_size):  # noqa: ARG002
        log = AuditLogRead(
            id=uuid4(),
            actor_user_id=uuid4(),
            action="test",
            entity_type="job",
            entity_id="1",
            metadata_json={},
            created_at=datetime.utcnow(),
        )
        return [log], 1

class AllowRBAC:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        return True

    async def user_has_any_permission(self, user_id, permissions):  # noqa: ARG002
        return True


def setup_audit_overrides():
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_audit_log_service] = lambda: DummyAuditService()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: AllowRBAC()


def test_list_audit_logs(client) -> None:
    setup_audit_overrides()

    response = client.get("/api/v1/audit-logs")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total"] == 1
