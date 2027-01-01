"""update exercise schema

Revision ID: 1ba3d01c75e9
Revises: 0004_onboarding
Create Date: 2026-12-30 18:17:14.188317

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '1ba3d01c75e9'
down_revision: Union[str, Sequence[str], None] = '0004_onboarding'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column("exercises", sa.Column("primary_muscle", sa.String(50), nullable=False))
    op.add_column("exercises", sa.Column("secondary_muscles", sa.JSON(), nullable=False))
    op.add_column("exercises", sa.Column("equipment", sa.String(50), nullable=False))
    op.add_column("exercises", sa.Column("exercise_type", sa.String(30), nullable=False, server_default="strength"))
    op.add_column("exercises", sa.Column("movement_pattern", sa.String(30), nullable=False))
    op.add_column("exercises", sa.Column("is_compound", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("exercises", sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()))
    op.create_index("ix_exercises_primary_muscle", "exercises", ["primary_muscle"])
    op.create_index("ix_exercises_equipment", "exercises", ["equipment"])
    op.drop_column("exercises", "muscle_group")


def downgrade() -> None:
    """Downgrade schema."""
    op.add_column("exercises", sa.Column("muscle_group", sa.String(50), nullable=False))
    op.drop_index("ix_exercises_equipment", table_name="exercises")
    op.drop_index("ix_exercises_primary_muscle", table_name="exercises")
    for column in (
        "created_at", "is_compound", "movement_pattern", "exercise_type",
        "equipment", "secondary_muscles", "primary_muscle",
    ):
        op.drop_column("exercises", column)