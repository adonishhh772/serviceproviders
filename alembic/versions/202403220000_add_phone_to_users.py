"""add phone column to users

Revision ID: 20240322_add_phone
Revises: 202402160004_notifications_audit_logs
Create Date: 2024-03-22
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "202403220001"
down_revision: Union[str, None] = "202402160004"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("phone", sa.String(length=32), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "phone")
