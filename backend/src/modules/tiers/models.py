from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    Integer,
    SmallInteger,
    String,
    CHAR,
    JSON,
    DateTime,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.core.database import Base


class Tier(Base):
    __tablename__ = "tiers"

    id: Mapped[int] = mapped_column(
        SmallInteger,
        primary_key=True,
        autoincrement=False
    )

    name: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        unique=True,
    )

    finish: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    archetype: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    pillars: Mapped[list[str]] = mapped_column(
        JSON,
        nullable=False,
        default=list,
        server_default=text("'[]'"),
    )

    color_hex: Mapped[str] = mapped_column(
        CHAR(7),
        nullable=False,
        default="#cd7f32",
        server_default=text("'#cd7f32'"),
    )


class TierStage(Base):
    __tablename__ = "tier_stages"

    __table_args__ = (
        UniqueConstraint(
            "tier_id",
            "stage",
            name="uq_tier_stages_tier_stage",
        ),
        CheckConstraint(
            "stage BETWEEN 1 AND 3",
            name="ck_tier_stages_stage",
        ),
    )

    id: Mapped[int] = mapped_column(
        SmallInteger,
        primary_key=True,
        autoincrement=True,
    )

    tier_id: Mapped[int] = mapped_column(
        SmallInteger,
        __import__("sqlalchemy").ForeignKey("tiers.id"),
        nullable=False,
    )

    stage: Mapped[int] = mapped_column(
        SmallInteger,
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    min_xp: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )