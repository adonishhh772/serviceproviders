from app.core.dependencies import get_auth_service
from app.main import app as fastapi_app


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
