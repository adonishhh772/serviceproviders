"""add customer_user_id to jobs

Revision ID: 202404110001
Revises: 202404090001
Create Date: 2024-04-11 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = "202404110001"
down_revision = "202404090001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "jobs",
        sa.Column(
            "customer_user_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
    )
    op.create_index("ix_jobs_customer_user", "jobs", ["customer_user_id"])


def downgrade() -> None:
    op.drop_index("ix_jobs_customer_user", table_name="jobs")
    op.drop_column("jobs", "customer_user_id")
