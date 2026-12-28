from alembic import op
import sqlalchemy as sa

revision = "0004_onboarding"
down_revision = "0003_workouts"
branch_labels = None
depends_on = None


def upgrade():
    op.alter_column("users", "display_name", existing_type=sa.String(50), nullable=True)

    op.add_column("users", sa.Column("strength_standard", sa.String(5), nullable=True))
    op.add_column("users", sa.Column("body_weight_kg", sa.Numeric(5, 2), nullable=True))
    op.add_column("users", sa.Column("height_cm", sa.Numeric(5, 1), nullable=True))
    op.add_column("users", sa.Column("days_per_week", sa.SmallInteger(), nullable=True))
    op.add_column("users", sa.Column("experience", sa.String(10), nullable=True))
    op.add_column("users", sa.Column("main_goal", sa.String(20), nullable=True))
    op.add_column("users", sa.Column("strength_tier_id", sa.SmallInteger(), nullable=True))
    op.add_column("users", sa.Column("onboarded_at", sa.DateTime(), nullable=True))
    op.create_foreign_key("fk_users_strength_tier", "users", "tiers", ["strength_tier_id"], ["id"])

    op.create_table(
        "strength_records",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("user_id", sa.BigInteger(), sa.ForeignKey("users.id"), nullable=False, index=True),
        sa.Column("lift", sa.String(10), nullable=False),
        sa.Column("e1rm_kg", sa.Numeric(6, 2), nullable=False),
        sa.Column("body_weight_kg", sa.Numeric(5, 2), nullable=False),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.text("0")),
        sa.Column("recorded_at", sa.DateTime(), nullable=False, server_default=sa.func.now()),
    )


def downgrade():
    op.drop_table("strength_records")
    op.drop_constraint("fk_users_strength_tier", "users", type_="foreignkey")
    for column in (
        "onboarded_at", "strength_tier_id", "main_goal", "experience",
        "days_per_week", "height_cm", "body_weight_kg", "strength_standard",
    ):
        op.drop_column("users", column) 