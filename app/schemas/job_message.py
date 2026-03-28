from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.utils.enums import JobMessageChannelEnum


class JobMessageCreate(BaseModel):
    body: str = Field(min_length=1, max_length=2000)
    channel: JobMessageChannelEnum = JobMessageChannelEnum.PROVIDER


class JobMessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    job_id: UUID
    author_role: str
    author_display_name: str
    body: str
    created_at: datetime
    is_author: bool
    channel: JobMessageChannelEnum
