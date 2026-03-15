import pytest
from fastapi.testclient import TestClient

from app.main import app as fastapi_app


@pytest.fixture()
def client() -> TestClient:
    with TestClient(fastapi_app) as client:
        yield client
    fastapi_app.dependency_overrides = {}
