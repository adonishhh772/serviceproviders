"""add summary column to service categories"""

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision = "202404090001"
down_revision = "202403240005"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("service_categories", sa.Column("summary", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("service_categories", "summary")
