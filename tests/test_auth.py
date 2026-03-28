from datetime import datetime
from uuid import uuid4

import pytest

import app.services.auth_service as auth_service_module
from app.core.dependencies import get_auth_service
from app.main import app as fastapi_app
from app.schemas.auth import RegisterRequest
from app.services.auth_service import AuthService
from app.utils.enums import RoleEnum


class DummyAuthService:
    async def login(self, email: str, password: str) -> dict[str, str]:
        return {"access_token": "access", "refresh_token": "refresh", "token_type": "bearer"}

    async def refresh(self, refresh_token: str) -> dict[str, str]:
        return {"access_token": "new", "refresh_token": refresh_token, "token_type": "bearer"}


def test_login_returns_token_payload(client) -> None:
    fastapi_app.dependency_overrides[get_auth_service] = lambda: DummyAuthService()

    response = client.post(
        "/api/v1/auth/login",
        json={"email": "user@example.com", "password": "secret"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["access_token"] == "access"
    assert payload["token_type"] == "bearer"


def test_refresh_returns_new_token(client) -> None:
    fastapi_app.dependency_overrides[get_auth_service] = lambda: DummyAuthService()

    response = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": "refresh"},
    )

    assert response.status_code == 200
    assert response.json()["access_token"] == "new"


class DummySession:
    def __init__(self) -> None:
        self.committed = False
        self.refreshed_user = None

    async def commit(self) -> None:
        self.committed = True

    async def refresh(self, user) -> None:  # pragma: no cover - simple state tracker
        self.refreshed_user = user


class DummyUserRepo:
    def __init__(self) -> None:
        self.session = DummySession()

    async def get_by_email(self, email: str):
        return None

    async def create(self, **kwargs):
        return DummyUser(**kwargs)


class DummyUser:
    def __init__(self, email: str, hashed_password: str, full_name: str, phone: str | None) -> None:
        self.id = uuid4()
        self.email = email
        self.hashed_password = hashed_password
        self.full_name = full_name
        self.phone = phone
        self.notification_preferences = {}
        self.is_active = True
        now = datetime.utcnow()
        self.created_at = now
        self.updated_at = now


class DummyRBACService:
    def __init__(self) -> None:
        self.ensure_calls: list[str] = []
        self.assign_calls: list[str] = []

    async def ensure_role(self, role_name: str) -> None:
        self.ensure_calls.append(role_name)

    async def assign_role_to_user(self, user: DummyUser, role_name: str) -> None:  # noqa: ARG002
        self.assign_calls.append(role_name)


class DummyAuditLogService:
    def __init__(self) -> None:
        self.logged = False

    async def log_action(self, **kwargs) -> None:  # noqa: ARG002
        self.logged = True


@pytest.mark.asyncio
async def test_register_user_ensures_role_created(monkeypatch) -> None:
    monkeypatch.setattr(auth_service_module, "hash_password", lambda pwd: "hashed")
    user_repo = DummyUserRepo()
    rbac_service = DummyRBACService()
    audit_service = DummyAuditLogService()
    service = AuthService(user_repo=user_repo, rbac_service=rbac_service, audit_service=audit_service)

    payload = RegisterRequest(email="new@example.com", full_name="New User", password="secret")
    user = await service.register_user(payload)

    assert user.email == "new@example.com"
    assert rbac_service.ensure_calls == [RoleEnum.USER.value]
    assert rbac_service.assign_calls == [RoleEnum.USER.value]
    assert user_repo.session.committed is True
    assert user_repo.session.refreshed_user == user
