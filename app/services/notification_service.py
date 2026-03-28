from __future__ import annotations

import asyncio
from collections import defaultdict
from typing import AsyncIterator
from uuid import UUID

from app.repositories.notification_repository import NotificationRepository
from app.schemas.notification import NotificationRead
from app.utils.enums import NotificationTypeEnum


class NotificationStream:
    def __init__(self) -> None:
        self._subscribers: dict[UUID, set[asyncio.Queue[NotificationRead]]] = defaultdict(set)

    def subscribe(self, user_id: UUID) -> asyncio.Queue[NotificationRead]:
        queue: asyncio.Queue[NotificationRead] = asyncio.Queue()
        self._subscribers[user_id].add(queue)
        return queue

    def unsubscribe(self, user_id: UUID, queue: asyncio.Queue[NotificationRead]) -> None:
        subscribers = self._subscribers.get(user_id)
        if not subscribers:
            return
        subscribers.discard(queue)
        if not subscribers:
            self._subscribers.pop(user_id, None)

    async def publish(self, user_id: UUID, notification: NotificationRead) -> None:
        subscribers = self._subscribers.get(user_id)
        if not subscribers:
            return
        for queue in list(subscribers):
            await queue.put(notification)


class NotificationService:
    def __init__(self, notification_repo: NotificationRepository, stream: NotificationStream | None = None) -> None:
        self.notification_repo = notification_repo
        self.session = notification_repo.session
        self.stream = stream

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
        notification = await self.notification_repo.create(
            user_id=user_id,
            title=title,
            message=message,
            type=notif_type,
            related_entity_type=related_entity_type,
            related_entity_id=related_entity_id,
        )
        await self.session.refresh(notification)
        payload = NotificationRead.model_validate(notification)
        if self.stream:
            await self.stream.publish(user_id, payload)
        if commit:
            await self.session.commit()

    def subscribe(self, user_id: UUID) -> asyncio.Queue[NotificationRead]:
        if not self.stream:
            raise RuntimeError("Notification streaming is not configured")
        return self.stream.subscribe(user_id)

    def unsubscribe(self, user_id: UUID, queue: asyncio.Queue[NotificationRead]) -> None:
        if not self.stream:
            return
        self.stream.unsubscribe(user_id, queue)
