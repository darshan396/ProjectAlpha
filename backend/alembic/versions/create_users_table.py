from alembic import op
import sqlalchemy as sa

revision = "0002_users"
down_revision = "0001_tiers"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "users",
        sa.Column("id", sa.BigInteger(), primary_key=True, autoincrement=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=True),
        sa.Column("google_sub", sa.String(255), nullable=True, unique=True),
        sa.Column("display_name", sa.String(50), nullable=True),
        sa.Column("handle", sa.String(30), nullable=True, unique=True),
        sa.Column("bio", sa.String(255), nullable=True),
        sa.Column("profile_image", sa.String(500), nullable=True),
        sa.Column("date_of_birth", sa.Date(), nullable=True),
        sa.Column("region", sa.String(100), nullable=True),
        sa.Column("country", sa.String(100), nullable=True),
        sa.Column("lifetime_xp", sa.Integer(), nullable=False, server_default=sa.text("0"), index=True),
        sa.Column("unit", sa.String(2), nullable=False, server_default=sa.text("'kg'")),
        sa.Column("role", sa.String(10), nullable=False, server_default=sa.text("'user'")),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("1")),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.text("0")),
        sa.Column("last_login_at", sa.DateTime(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
        sa.CheckConstraint(
            "password_hash IS NOT NULL OR google_sub IS NOT NULL",
            name="ck_users_sign_in_method",
        ),
        sa.CheckConstraint("lifetime_xp >= 0", name="ck_users_lifetime_xp"),
        sa.CheckConstraint("unit IN ('kg', 'lb')", name="ck_users_unit"),
        sa.CheckConstraint("role IN ('user', 'admin')", name="ck_users_role"),
    )


def downgrade():
    op.drop_table("users")