"""add provider messaging flag to jobs

Revision ID: 202405150002
Revises: 202405150001_add_channel_to_job_messages
Create Date: 2024-05-15 00:10:00.000000
"""

from typing import Sequence

from alembic import op
import sqlalchemy as sa


revision: str = "202405150002"
down_revision: str | None = "202405150001_add_channel_to_job_messages"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "jobs",
        sa.Column("provider_messaging_enabled", sa.Boolean(), nullable=False, server_default=sa.text("false")),
    )
    op.alter_column("jobs", "provider_messaging_enabled", server_default=None)


def downgrade() -> None:
    op.drop_column("jobs", "provider_messaging_enabled")
