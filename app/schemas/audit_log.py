from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class AuditLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    actor_user_id: UUID | None
    action: str
    entity_type: str
    entity_id: str | None
    metadata_json: dict | None
    created_at: datetime


class AuditLogFilter(BaseModel):
    action: str | None = None
    entity_type: str | None = None
    actor_user_id: UUID | None = None
