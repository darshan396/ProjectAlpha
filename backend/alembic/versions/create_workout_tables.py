from alembic import op
import sqlalchemy as sa

revision = "0003_workouts"
down_revision = "0002_users"
branch_labels = None
depends_on = None


def upgrade():

    op.create_table(
        "exercises",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False, unique=True),
        sa.Column("muscle_group", sa.String(50), nullable=False),
    )
    op.create_table(
        "workouts",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("user_id", sa.BigInteger(), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("status", sa.String(20), nullable=False, server_default=sa.text("'in_progress'")),
        sa.Column("started_at", sa.DateTime(), nullable=False),
        sa.Column("completed_at", sa.DateTime(), nullable=True),
        sa.Column("xp_awarded", sa.Integer(), nullable=False, server_default=sa.text("0")),
        sa.Column("xp_date", sa.Date(), nullable=True),
        sa.Column("duration_secs", sa.Integer(), nullable=True),
        sa.UniqueConstraint("user_id", "xp_date", name="uq_workouts_user_xp_date"),
        sa.CheckConstraint("xp_awarded >= 0", name="ck_workouts_xp"),
        sa.Index("ix_workouts_user_started", "user_id", "started_at"),
    )
    op.create_table(
        "workout_exercises",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("workout_id", sa.BigInteger(), sa.ForeignKey("workouts.id"), nullable=False),
        sa.Column("exercise_id", sa.BigInteger(), sa.ForeignKey("exercises.id"), nullable=False),
        sa.Column("sequence", sa.Integer(), nullable=False),
        sa.UniqueConstraint("workout_id", "sequence", name="uq_workout_exercises_sequence"),
    )
    op.create_table(
        "workout_sets",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("workout_exercise_id", sa.BigInteger(), sa.ForeignKey("workout_exercises.id"), nullable=False),
        sa.Column("set_number", sa.Integer(), nullable=False),
        sa.Column("reps", sa.Integer(), nullable=False),
        sa.Column("weight_kg", sa.Numeric(7, 2), nullable=False),
        sa.Column("is_completed", sa.Boolean(), nullable=False, server_default=sa.text("0")),
        sa.UniqueConstraint("workout_exercise_id", "set_number", name="uq_workout_sets_number"),
        sa.CheckConstraint("reps > 0", name="ck_workout_sets_reps"),
        sa.CheckConstraint("weight_kg >= 0", name="ck_workout_sets_weight"),
    )


def downgrade():
    op.drop_table("workout_sets")
    op.drop_table("workout_exercises")
    op.drop_table("workouts")
    op.drop_table("exercises")