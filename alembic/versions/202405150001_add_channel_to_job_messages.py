"""add channel to job messages

Revision ID: 202405150001
Revises: 202405020001_add_job_messages_table
Create Date: 2024-05-15 00:00:00.000000
"""

from typing import Sequence

from alembic import op
import sqlalchemy as sa


revision: str = "202405150001"
down_revision: str | None = "202405020001_add_job_messages_table"
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "job_messages",
        sa.Column("channel", sa.String(length=32), nullable=False, server_default="provider"),
    )
    op.alter_column("job_messages", "channel", server_default=None)


def downgrade() -> None:
    op.drop_column("job_messages", "channel")
