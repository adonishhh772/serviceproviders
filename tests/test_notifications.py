from datetime import datetime
from uuid import uuid4

from fastapi import status

from app.core.dependencies import get_current_user, get_notification_service
from app.main import app as fastapi_app
from app.schemas.notification import NotificationRead
from app.utils.enums import NotificationTypeEnum


class DummyUser:
    def __init__(self) -> None:
        self.id = uuid4()
        self.email = "user@example.com"
        self.full_name = "User"
        self.is_active = True


class DummyNotificationService:
    def __init__(self) -> None:
        self.notifications = [
            NotificationRead(
                id=uuid4(),
                user_id=DUMMY_USER.id,
                title="Test",
                message="Hello",
                type=NotificationTypeEnum.PROVIDER_STATUS,
                is_read=False,
                related_entity_type=None,
                related_entity_id=None,
                created_at=datetime.utcnow(),
            )
        ]

    async def list_notifications(self, user_id, page, page_size):  # noqa: ARG002
        return self.notifications, len(self.notifications)

    async def mark_as_read(self, notification_id, user_id):  # noqa: ARG002
        note = self.notifications[0].model_copy(update={"is_read": True})
        return note

    async def mark_all_as_read(self, user_id):  # noqa: ARG002
        return len(self.notifications)


DUMMY_USER = DummyUser()

def setup_notification_overrides(service=None):
    fastapi_app.dependency_overrides[get_current_user] = lambda: DUMMY_USER
    fastapi_app.dependency_overrides[get_notification_service] = lambda: service or DummyNotificationService()


def test_list_notifications(client) -> None:
    setup_notification_overrides()

    response = client.get("/api/v1/notifications")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["total"] == 1


def test_mark_notification_read(client) -> None:
    service = DummyNotificationService()
    setup_notification_overrides(service=service)

    response = client.post(f"/api/v1/notifications/{service.notifications[0].id}/read")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["is_read"] is True


def test_mark_all_notifications(client) -> None:
    setup_notification_overrides()

    response = client.post("/api/v1/notifications/read-all")

    assert response.status_code == status.HTTP_200_OK
    assert response.json()["updated"] == 1
