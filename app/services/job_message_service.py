from uuid import UUID

from app.repositories.job_message_repository import JobMessageRepository
from app.services.notification_service import NotificationService
from app.utils.enums import JobMessageChannelEnum, NotificationTypeEnum


class JobMessageService:
    def __init__(self, message_repo: JobMessageRepository, notification_service: NotificationService) -> None:
        self.message_repo = message_repo
        self.session = message_repo.session
        self.notification_service = notification_service

    async def list_messages(
        self,
        *,
        job_id: UUID,
        page: int,
        page_size: int,
        channels: list[JobMessageChannelEnum] | None = None,
    ):
        offset = (page - 1) * page_size
        channel_values = [channel.value for channel in channels] if channels else None
        items = await self.message_repo.list_for_job(
            job_id=job_id,
            offset=offset,
            limit=page_size,
            channels=channel_values,
        )
        total = await self.message_repo.count_for_job(job_id=job_id, channels=channel_values)
        return items, total

    async def create_message(
        self,
        *,
        job_id: UUID,
        author_user_id: UUID,
        author_role: str,
        body: str,
        notify_user_ids: list[UUID],
        channel: JobMessageChannelEnum,
    ):
        message = await self.message_repo.create(
            job_id=job_id,
            author_user_id=author_user_id,
            author_role=author_role,
            body=body,
            channel=channel.value,
        )
        await self.session.commit()
        for user_id in notify_user_ids:
            await self.notification_service.create_notification(
                user_id=user_id,
                title="New job message",
                message=body[:120],
                notif_type=NotificationTypeEnum.JOB_MESSAGE,
                related_entity_type="job",
                related_entity_id=str(job_id),
                commit=True,
            )
        return message
