"""service coverage and pricing tiers"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = "202403240005"
down_revision = "202403220004"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "service_pricing_tiers",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "service_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("services.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("label", sa.String(length=128), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("amount", sa.String(length=64), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index(
        "ix_service_pricing_tiers_service",
        "service_pricing_tiers",
        ["service_id"],
    )

    op.create_table(
        "service_faqs",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "service_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("services.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("question", sa.String(length=512), nullable=False),
        sa.Column("answer", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index(
        "ix_service_faqs_service",
        "service_faqs",
        ["service_id"],
    )

    op.create_table(
        "service_postcode_coverages",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "service_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("services.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("postcode_outward", sa.String(length=8), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("service_id", "postcode_outward", name="uq_service_postcode_outward"),
    )
    op.create_index(
        "ix_service_postcode_outward",
        "service_postcode_coverages",
        ["postcode_outward"],
    )

    op.add_column(
        "services",
        sa.Column("hero_copy", sa.Text(), nullable=True),
    )
    op.add_column(
        "services",
        sa.Column("long_description", sa.Text(), nullable=True),
    )
    op.add_column(
        "services",
        sa.Column("availability_note", sa.Text(), nullable=True),
    )
    op.add_column(
        "services",
        sa.Column("is_same_day_available", sa.Boolean(), nullable=False, server_default=sa.false()),
    )

    op.add_column(
        "provider_services",
        sa.Column("status", sa.String(length=32), nullable=False, server_default="active"),
    )
    op.add_column(
        "provider_services",
        sa.Column("service_radius_km", sa.Integer(), nullable=True),
    )
    op.add_column(
        "provider_services",
        sa.Column("notes", sa.Text(), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("provider_services", "notes")
    op.drop_column("provider_services", "service_radius_km")
    op.drop_column("provider_services", "status")

    op.drop_column("services", "availability_note")
    op.drop_column("services", "long_description")
    op.drop_column("services", "hero_copy")
    op.drop_column("services", "is_same_day_available")

    op.drop_index("ix_service_postcode_outward", table_name="service_postcode_coverages")
    op.drop_table("service_postcode_coverages")

    op.drop_index("ix_service_faqs_service", table_name="service_faqs")
    op.drop_table("service_faqs")

    op.drop_index("ix_service_pricing_tiers_service", table_name="service_pricing_tiers")
    op.drop_table("service_pricing_tiers")

    op.drop_column("service_categories", "summary")
    op.add_column(
        "service_categories",
        sa.Column("summary", sa.Text(), nullable=True),
    )
