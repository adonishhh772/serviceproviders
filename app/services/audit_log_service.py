from uuid import UUID

from app.repositories.audit_log_repository import AuditLogRepository
from app.schemas.audit_log import AuditLogRead


class AuditLogService:
    def __init__(self, audit_repo: AuditLogRepository) -> None:
        self.audit_repo = audit_repo
        self.session = audit_repo.session

    async def log_action(
        self,
        *,
        actor_user_id: UUID | None,
        action: str,
        entity_type: str,
        entity_id: str | None = None,
        metadata: dict | None = None,
        commit: bool = False,
    ) -> None:
        await self.audit_repo.create(
            actor_user_id=actor_user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            metadata=metadata,
        )
        if commit:
            await self.session.commit()

    async def list_logs(
        self,
        *,
        action: str | None,
        entity_type: str | None,
        actor_user_id: UUID | None,
        page: int,
        page_size: int,
    ) -> tuple[list[AuditLogRead], int]:
        offset = (page - 1) * page_size
        logs, total = await self.audit_repo.list_logs(
            action=action,
            entity_type=entity_type,
            actor_user_id=actor_user_id,
            offset=offset,
            limit=page_size,
        )
        return [AuditLogRead.model_validate(log) for log in logs], total
