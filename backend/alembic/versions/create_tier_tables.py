from alembic import op 
import sqlalchemy as sa

revision = "0001_tiers"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    op.create_table(
        "tiers",
        sa.Column("id", sa.SmallInteger(), primary_key=True),
        sa.Column("name", sa.String(30),nullable=False,  primary_key=False ,unique=True),
        sa.Column("archetype", sa.String(50), nullable=False),
        sa.Column("finish", sa.String(30), nullable=False),
        sa.Column("pillars", sa.JSON(), nullable=False),
        sa.Column("color_hex", sa.CHAR(7), nullable=False),
    )

    op.create_table(
        "tier_stages",
        sa.Column("id", sa.SmallInteger(), primary_key=True),
        sa.Column("tier_id", sa.SmallInteger(), sa.ForeignKey("tiers.id"), nullable=False),
        sa.Column("stage", sa.SmallInteger(), nullable=False),
        sa.Column("title", sa.String(50), nullable=False),
        sa.Column("min_xp", sa.Integer(), nullable=False, unique=True),
        sa.UniqueConstraint("tier_id", "stage", name="uq_tier_stages_tier_stage"),
        sa.CheckConstraint("stage BETWEEN 1 AND 3", name="ck_tier_stages_stage"),
    )

def downgrade():
    #tier stages is dropped first since is uses a foriegn key
    op.drop_table("tier_stages")
    op.drop_table("tiers")
