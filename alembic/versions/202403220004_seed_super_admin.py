"""seed default super admin user

Revision ID: 202403220004
Revises: 202403220003
Create Date: 2024-03-22
"""

from uuid import uuid4

from alembic import op
import sqlalchemy as sa

from app.core.security import hash_password

revision = "202403220004"
down_revision = "202403220003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    conn = op.get_bind()
    admin_email = "admin@example.com"
    existing = conn.execute(
        sa.text("SELECT id FROM users WHERE email = :email"),
        {"email": admin_email},
    ).scalar()
    if existing:
        return

    user_id = str(uuid4())
    password_hash = hash_password("ChangeMe!23")

    conn.execute(
        sa.text(
            """
            INSERT INTO users (id, email, hashed_password, full_name, is_active, created_at, updated_at)
            VALUES (:id, :email, :hashed_password, :full_name, true, now(), now())
            """
        ),
        {
            "id": user_id,
            "email": admin_email,
            "hashed_password": password_hash,
            "full_name": "Initial Super Admin",
        },
    )

    role_id = conn.execute(
        sa.text("SELECT id FROM roles WHERE name = :name"),
        {"name": "SUPER_ADMIN"},
    ).scalar()

    if role_id:
        conn.execute(
            sa.text(
                """
                INSERT INTO user_roles (id, user_id, role_id)
                VALUES (:id, :user_id, :role_id)
                """
            ),
            {
                "id": str(uuid4()),
                "user_id": user_id,
                "role_id": role_id,
            },
        )


def downgrade() -> None:
    conn = op.get_bind()
    admin_email = "admin@example.com"
    user_id = conn.execute(
        sa.text("SELECT id FROM users WHERE email = :email"),
        {"email": admin_email},
    ).scalar()
    if not user_id:
        return

    conn.execute(sa.text("DELETE FROM user_roles WHERE user_id = :user_id"), {"user_id": user_id})
    conn.execute(sa.text("DELETE FROM users WHERE id = :user_id"), {"user_id": user_id})
