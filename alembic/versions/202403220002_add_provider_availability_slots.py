"""add availability slots to provider profiles

Revision ID: 20240322_add_provider_availability
Revises: 20240322_add_notification_prefs
Create Date: 2024-03-22
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "202403220003"
down_revision: Union[str, None] = "202403220002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("provider_profiles", sa.Column("availability_slots", sa.JSON(), nullable=True))


def downgrade() -> None:
    op.drop_column("provider_profiles", "availability_slots")
