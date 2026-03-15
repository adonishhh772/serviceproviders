from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundException
from app.models.notification import Notification


class NotificationRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def list_for_user(self, *, user_id: UUID, offset: int, limit: int) -> tuple[list[Notification], int]:
        stmt: Select = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        result = await self.session.execute(stmt)
        items = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(Notification).where(Notification.user_id == user_id)
        total = await self.session.scalar(count_stmt) or 0
        return items, total

    async def create(self, **data) -> Notification:
        notification = Notification(**data)
        self.session.add(notification)
        await self.session.flush()
        return notification

    async def get_for_user(self, *, notification_id: UUID, user_id: UUID) -> Notification:
        stmt = select(Notification).where(Notification.id == notification_id, Notification.user_id == user_id)
        result = await self.session.execute(stmt)
        notification = result.scalars().first()
        if not notification:
            raise NotFoundException(detail="Notification not found")
        return notification

    async def mark_read(self, notification: Notification) -> Notification:
        notification.is_read = True
        await self.session.flush()
        await self.session.refresh(notification)
        return notification

    async def mark_all_read(self, *, user_id: UUID) -> int:
        stmt = (
            select(Notification)
            .where(Notification.user_id == user_id, Notification.is_read.is_(False))
        )
        result = await self.session.execute(stmt)
        notifications = result.scalars().all()
        for notification in notifications:
            notification.is_read = True
        await self.session.flush()
        return len(notifications)
