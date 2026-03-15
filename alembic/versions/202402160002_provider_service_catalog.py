"""Add provider and service catalog tables"""

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = "202402160002"
down_revision = "202402160001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "provider_profiles",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider_type", sa.String(length=32), nullable=False),
        sa.Column("company_name", sa.String(length=255), nullable=True),
        sa.Column("display_name", sa.String(length=255), nullable=False),
        sa.Column("phone", sa.String(length=32), nullable=True),
        sa.Column("onboarding_status", sa.String(length=32), nullable=False),
        sa.Column("bio", sa.Text(), nullable=True),
        sa.Column("service_radius_km", sa.Integer(), nullable=True),
        sa.Column("base_postcode", sa.String(length=16), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("user_id", name="uq_provider_user"),
    )
    op.create_index("ix_provider_profiles_user", "provider_profiles", ["user_id"])
    op.create_index("ix_provider_profiles_onboarding", "provider_profiles", ["onboarding_status"])
    op.create_index("ix_provider_profiles_active", "provider_profiles", ["is_active"])
    op.create_index("ix_provider_profiles_postcode", "provider_profiles", ["base_postcode"])

    op.create_table(
        "provider_service_areas",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "provider_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("postcode", sa.String(length=16), nullable=False),
        sa.Column("city", sa.String(length=128), nullable=True),
        sa.Column("is_primary", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_provider_service_areas_provider", "provider_service_areas", ["provider_id"])

    op.create_table(
        "service_categories",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("slug", sa.String(length=255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("slug", name="uq_service_category_slug"),
        sa.UniqueConstraint("name", name="uq_service_category_name"),
    )
    op.create_index("ix_service_category_slug", "service_categories", ["slug"])

    op.create_table(
        "services",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "category_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("service_categories.id", ondelete="RESTRICT"),
            nullable=False,
        ),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("slug", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("booking_mode", sa.String(length=32), nullable=False),
        sa.Column("pricing_mode", sa.String(length=32), nullable=False),
        sa.Column("default_duration_minutes", sa.Integer(), nullable=True),
        sa.Column("minimum_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("is_emergency_eligible", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("slug", name="uq_service_slug"),
    )
    op.create_index("ix_services_slug", "services", ["slug"])
    op.create_index("ix_services_category", "services", ["category_id"])
    op.create_index("ix_services_booking_mode", "services", ["booking_mode"])
    op.create_index("ix_services_is_active", "services", ["is_active"])

    op.create_table(
        "provider_services",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True, nullable=False),
        sa.Column(
            "provider_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("provider_profiles.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "service_id",
            postgresql.UUID(as_uuid=True),
            sa.ForeignKey("services.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("custom_base_price", sa.Numeric(10, 2), nullable=True),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_provider_services_provider", "provider_services", ["provider_id"])
    op.create_index("ix_provider_services_service", "provider_services", ["service_id"])


def downgrade() -> None:
    op.drop_index("ix_provider_services_service", table_name="provider_services")
    op.drop_index("ix_provider_services_provider", table_name="provider_services")
    op.drop_table("provider_services")

    op.drop_index("ix_services_is_active", table_name="services")
    op.drop_index("ix_services_booking_mode", table_name="services")
    op.drop_index("ix_services_category", table_name="services")
    op.drop_index("ix_services_slug", table_name="services")
    op.drop_table("services")

    op.drop_index("ix_service_category_slug", table_name="service_categories")
    op.drop_table("service_categories")

    op.drop_index("ix_provider_service_areas_provider", table_name="provider_service_areas")
    op.drop_table("provider_service_areas")

    op.drop_index("ix_provider_profiles_active", table_name="provider_profiles")
    op.drop_index("ix_provider_profiles_onboarding", table_name="provider_profiles")
    op.drop_index("ix_provider_profiles_user", table_name="provider_profiles")
    op.drop_index("ix_provider_profiles_postcode", table_name="provider_profiles")
    op.drop_table("provider_profiles")
