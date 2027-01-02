
from alembic import op
import sqlalchemy as sa

revision = "bb939e078afa"
down_revision = "22e2742b5ee4"
branch_labels = None
depends_on = None

def upgrade():
    op.add_column(
        "workouts",
        sa.Column("title", sa.String(100), nullable=True),
    )


def downgrade():
    op.drop_column("workouts", "title")
