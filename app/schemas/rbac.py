from uuid import UUID

from pydantic import BaseModel, ConfigDict


class RoleCreate(BaseModel):
    name: str
    description: str | None = None


class RoleRead(RoleCreate):
    model_config = ConfigDict(from_attributes=True)

    id: UUID


class PermissionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    description: str | None = None


class RoleAssignmentRequest(BaseModel):
    user_id: UUID
    role_name: str
