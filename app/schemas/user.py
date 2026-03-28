from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, ConfigDict


class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone: str | None = None


class UserCreate(UserBase):
    password: str


class UserRead(UserBase):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime


class UserProfile(UserRead):
    roles: list[str]
    permissions: list[str]
    notification_preferences: dict | None = None


class UserUpdate(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    password: str | None = None
    notification_preferences: dict | None = None
