"""add schedule fields to jobs

Revision ID: 202405010001
Revises: 202404110001_add_customer_user_to_jobs
Create Date: 2024-05-01 00:00:00.000000
"""

from typing import Sequence

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '202405010001'
down_revision: str | None = '202404110001'
branch_labels: Sequence[str] | None = None
depends_on: Sequence[str] | None = None


def upgrade() -> None:
    op.add_column('jobs', sa.Column('scheduled_start', sa.DateTime(timezone=True), nullable=True))
    op.add_column('jobs', sa.Column('scheduled_end', sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column('jobs', 'scheduled_end')
    op.drop_column('jobs', 'scheduled_start')
