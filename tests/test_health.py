from fastapi import status


def test_healthz(client) -> None:
    response = client.get("/healthz")
    assert response.status_code == status.HTTP_200_OK
    assert response.json()["status"] == "ok"


def test_readyz(client) -> None:
    response = client.get("/readyz")
    assert response.status_code == status.HTTP_200_OK


def test_livez(client) -> None:
    response = client.get("/livez")
    assert response.status_code == status.HTTP_200_OK
