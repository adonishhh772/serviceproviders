from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_audit_log_service, permission_guard
from app.schemas.audit_log import AuditLogRead
from app.services.audit_log_service import AuditLogService
from app.utils.pagination import PaginatedResult, paginate

router = APIRouter(prefix="/audit-logs", tags=["audit"], dependencies=[Depends(permission_guard(["rbac.manage"]))])


@router.get("/", response_model=PaginatedResult[AuditLogRead])
async def list_audit_logs(
    *,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    action: str | None = None,
    entity_type: str | None = None,
    actor_user_id: UUID | None = None,
    audit_service: AuditLogService = Depends(get_audit_log_service),
) -> PaginatedResult[AuditLogRead]:
    logs, total = await audit_service.list_logs(
        action=action,
        entity_type=entity_type,
        actor_user_id=actor_user_id,
        page=page,
        page_size=page_size,
    )
    return paginate(logs, total, page, page_size)
