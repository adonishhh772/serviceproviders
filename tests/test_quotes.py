from types import SimpleNamespace
from uuid import UUID, uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_provider_service, get_quote_service, get_rbac_service
from app.main import app as fastapi_app
from app.utils.enums import QuoteStatusEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "provider@example.com"
        self.full_name = "Provider"
        self.is_active = True


class DummyProvider:
    def __init__(self, provider_id: UUID | None = None) -> None:
        self.id = provider_id or uuid4()
        self.user_id = uuid4()


class AllowQuotesRBAC:
    async def user_has_permissions(self, user_id, permissions):  # noqa: ARG002
        if permissions == ["quotes.read_all"]:
            return False
        return True

    async def user_has_any_permission(self, user_id, permissions):  # noqa: ARG002
        return True


class DummyProviderService:
    def __init__(self, provider: DummyProvider | None = None) -> None:
        self.provider = provider or DummyProvider()

    async def get_self_provider(self, user):  # noqa: ARG002
        return self.provider


class DummyQuoteService:
    def __init__(self) -> None:
        self.quote = SimpleNamespace(
            id=uuid4(),
            job_id=uuid4(),
            provider_id=uuid4(),
            amount=100.0,
            labour_mode=None,
            estimated_duration_minutes=None,
            notes=None,
            status=QuoteStatusEnum.DRAFT,
            expires_at=None,
            created_at=None,
            updated_at=None,
        )
        self.created_payload = None

    async def list_quotes(self, **kwargs):  # noqa: D401
        return [self.quote], 1

    async def get_quote(self, quote_id):  # noqa: ARG002
        return self.quote

    async def create_quote(self, data):  # noqa: D401
        self.created_payload = data
        self.quote.provider_id = data["provider_id"]
        return self.quote

    async def update_quote(self, quote_id, data, provider=None):  # noqa: ARG002
        if data.get("status"):
            self.quote.status = data["status"]
        return self.quote

    async def submit_quote(self, quote_id, provider):  # noqa: ARG002
        self.quote.status = QuoteStatusEnum.SUBMITTED
        return self.quote

    async def withdraw_quote(self, quote_id, provider):  # noqa: ARG002
        self.quote.status = QuoteStatusEnum.WITHDRAWN
        return self.quote


def setup_quote_overrides(quote_service=None):
    fastapi_app.dependency_overrides[get_current_user] = lambda: DummyUser()
    fastapi_app.dependency_overrides[get_quote_service] = lambda: quote_service or DummyQuoteService()
    fastapi_app.dependency_overrides[get_provider_service] = lambda: DummyProviderService()
    fastapi_app.dependency_overrides[get_rbac_service] = lambda: AllowQuotesRBAC()


def test_create_quote_sets_provider_id(client) -> None:
    quote_service = DummyQuoteService()
    setup_quote_overrides(quote_service)

    payload = {
        "job_id": str(uuid4()),
        "provider_id": str(uuid4()),
        "amount": 150.0,
    }
    response = client.post("/api/v1/quotes", json=payload)

    assert response.status_code == status.HTTP_201_CREATED
    assert quote_service.created_payload["provider_id"] != UUID(payload["provider_id"])
    assert response.json()["provider_id"] == str(quote_service.created_payload["provider_id"])


def test_submit_quote_changes_status(client) -> None:
    quote_service = DummyQuoteService()
    setup_quote_overrides(quote_service)

    response = client.post(f"/api/v1/quotes/{quote_service.quote.id}/submit")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == QuoteStatusEnum.SUBMITTED
