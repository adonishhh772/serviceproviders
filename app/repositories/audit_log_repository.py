from uuid import UUID

from sqlalchemy import Select, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog


class AuditLogRepository:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(
        self,
        *,
        actor_user_id: UUID | None,
        action: str,
        entity_type: str,
        entity_id: str | None,
        metadata: dict | None,
    ) -> AuditLog:
        log = AuditLog(
            actor_user_id=actor_user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            metadata_json=metadata,
        )
        self.session.add(log)
        await self.session.flush()
        return log

    async def list_logs(
        self,
        *,
        action: str | None = None,
        entity_type: str | None = None,
        actor_user_id: UUID | None = None,
        offset: int = 0,
        limit: int = 20,
    ) -> tuple[list[AuditLog], int]:
        stmt: Select = select(AuditLog).order_by(AuditLog.created_at.desc())
        if action:
            stmt = stmt.where(AuditLog.action == action)
        if entity_type:
            stmt = stmt.where(AuditLog.entity_type == entity_type)
        if actor_user_id:
            stmt = stmt.where(AuditLog.actor_user_id == actor_user_id)
        result = await self.session.execute(stmt.offset(offset).limit(limit))
        items = list(result.scalars().all())

        count_stmt = select(func.count()).select_from(AuditLog)
        if action:
            count_stmt = count_stmt.where(AuditLog.action == action)
        if entity_type:
            count_stmt = count_stmt.where(AuditLog.entity_type == entity_type)
        if actor_user_id:
            count_stmt = count_stmt.where(AuditLog.actor_user_id == actor_user_id)
        total = await self.session.scalar(count_stmt) or 0
        return items, total
