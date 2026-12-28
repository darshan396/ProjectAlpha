from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    SmallInteger,
    String,
    func,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from src.core.database import Base
from src.modules.tiers import models as tier_models  # noqa: F401  (registers "tiers" for the FK)


class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "password_hash IS NOT NULL OR google_sub IS NOT NULL",
            name="ck_users_sign_in_method",
        ),
        CheckConstraint("lifetime_xp >= 0", name="ck_users_lifetime_xp"),
        CheckConstraint("unit IN ('kg', 'lb')", name="ck_users_unit"),
        CheckConstraint("role IN ('user', 'admin')", name="ck_users_role"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    password_hash: Mapped[str | None] = mapped_column(String(255))
    google_sub: Mapped[str | None] = mapped_column(String(255), unique=True)

    # profile
    display_name: Mapped[str | None] = mapped_column(String(50))
    handle: Mapped[str | None] = mapped_column(String(30), unique=True)
    bio: Mapped[str | None] = mapped_column(String(255))
    profile_image: Mapped[str | None] = mapped_column(String(500))
    date_of_birth: Mapped[date | None] = mapped_column(Date)
    region: Mapped[str | None] = mapped_column(String(100))
    country: Mapped[str | None] = mapped_column(String(100))

    # onboarding
    strength_standard: Mapped[str | None] = mapped_column(String(5))
    body_weight_kg: Mapped[Decimal | None] = mapped_column(Numeric(5, 2))
    height_cm: Mapped[Decimal | None] = mapped_column(Numeric(5, 1))
    days_per_week: Mapped[int | None] = mapped_column(SmallInteger)
    experience: Mapped[str | None] = mapped_column(String(10))
    main_goal: Mapped[str | None] = mapped_column(String(20))
    strength_tier_id: Mapped[int | None] = mapped_column(
        SmallInteger, ForeignKey("tiers.id", name="fk_users_strength_tier")
    )
    onboarded_at: Mapped[datetime | None] = mapped_column(DateTime)

    # account
    lifetime_xp: Mapped[int] = mapped_column(Integer, server_default=text("0"), index=True)
    unit: Mapped[str] = mapped_column(String(2), server_default=text("'kg'"))
    role: Mapped[str] = mapped_column(String(10), server_default=text("'user'"))
    is_active: Mapped[bool] = mapped_column(Boolean, server_default=text("1"))
    is_verified: Mapped[bool] = mapped_column(Boolean, server_default=text("0"))
    last_login_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, server_default=func.now(), onupdate=func.now()
    )


class StrengthRecord(Base):
    __tablename__ = "strength_records"

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    user_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("users.id"), index=True)
    lift: Mapped[str] = mapped_column(String(10))
    e1rm_kg: Mapped[Decimal] = mapped_column(Numeric(6, 2))
    body_weight_kg: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    is_verified: Mapped[bool] = mapped_column(Boolean, server_default=text("0"))
    recorded_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())