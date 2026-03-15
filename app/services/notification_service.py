from uuid import UUID

from app.repositories.notification_repository import NotificationRepository
from app.schemas.notification import NotificationRead
from app.utils.enums import NotificationTypeEnum


class NotificationService:
    def __init__(self, notification_repo: NotificationRepository) -> None:
        self.notification_repo = notification_repo
        self.session = notification_repo.session

    async def list_notifications(self, *, user_id: UUID, page: int, page_size: int) -> tuple[list[NotificationRead], int]:
        offset = (page - 1) * page_size
        items, total = await self.notification_repo.list_for_user(user_id=user_id, offset=offset, limit=page_size)
        return [NotificationRead.model_validate(item) for item in items], total

    async def mark_as_read(self, *, notification_id: UUID, user_id: UUID) -> NotificationRead:
        notification = await self.notification_repo.get_for_user(notification_id=notification_id, user_id=user_id)
        updated = await self.notification_repo.mark_read(notification)
        await self.session.commit()
        return NotificationRead.model_validate(updated)

    async def mark_all_as_read(self, *, user_id: UUID) -> int:
        count = await self.notification_repo.mark_all_read(user_id=user_id)
        await self.session.commit()
        return count

    async def create_notification(
        self,
        *,
        user_id: UUID,
        title: str,
        message: str,
        notif_type: NotificationTypeEnum,
        related_entity_type: str | None = None,
        related_entity_id: str | None = None,
        commit: bool = False,
    ) -> None:
        await self.notification_repo.create(
            user_id=user_id,
            title=title,
            message=message,
            type=notif_type,
            related_entity_type=related_entity_type,
            related_entity_id=related_entity_id,
        )
        if commit:
            await self.session.commit()
