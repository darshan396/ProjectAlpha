from alembic import op
import sqlalchemy as sa

revision = "0006_slug_title"
down_revision = "1ba3d01c75e9"
branch_labels = None
depends_on = None


def upgrade():
    # The old rows have no slug and don't match the app. They are re-seeded after this.
    # This fails safely if any workout already uses an exercise.
    op.execute("DELETE FROM exercises")
    op.add_column("exercises", sa.Column("slug", sa.String(100), nullable=False))
    op.create_unique_constraint("uq_exercises_slug", "exercises", ["slug"])
    op.add_column("workouts", sa.Column("title", sa.String(100), nullable=True))


def downgrade():
    op.drop_column("workouts", "title")
    op.drop_constraint("uq_exercises_slug", "exercises", type_="unique")
    op.drop_column("exercises", "slug")
