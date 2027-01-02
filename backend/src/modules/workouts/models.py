from datetime import date, datetime
from decimal import Decimal

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
    text,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.mysql import JSON
from src.core.database import Base



class Exercise(Base):
    __tablename__ = "exercises"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True,
    )

    slug: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
        unique=True,
    )

    primary_muscle: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    secondary_muscles: Mapped[list] = mapped_column(
        JSON,
        nullable=False,
        default=list,
    )

    equipment: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
    )

    exercise_type: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        default="strength",
    )

    movement_pattern: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    is_compound: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    workout_entries = relationship(
        "WorkoutExercise",
        back_populates="exercise",
    )

    __table_args__ = (
        Index("ix_exercises_primary_muscle", "primary_muscle"),
        Index("ix_exercises_equipment", "equipment"),
    )
    

class Workout(Base):
    __tablename__ = "workouts"
    __table_args__ = (
        UniqueConstraint("user_id", "xp_date", name="uq_workouts_user_xp_date"),
        CheckConstraint("xp_awarded >= 0", name="ck_workouts_xp"),
        Index("ix_workouts_user_started", "user_id", "started_at"),
    )

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id"),
        nullable=False,
    )

    title: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        server_default=text("'in_progress'"),
    )

    started_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )

    xp_awarded: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        server_default=text("0"),
    )

    xp_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    duration: Mapped[int] = mapped_column(
        "duration_secs",
        Integer,
        nullable=False,
        server_default=text("0"),
    )

    exercises: Mapped[list["WorkoutExercise"]] = relationship(
        back_populates="workout",
        order_by="WorkoutExercise.sequence",
        cascade="all, delete-orphan",
    )


class WorkoutExercise(Base):
    __tablename__ = "workout_exercises"
    __table_args__ = (
        UniqueConstraint("workout_id", "sequence", name="uq_workout_exercises_sequence"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    workout_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("workouts.id"))
    exercise_id: Mapped[int] = mapped_column(BigInteger, ForeignKey("exercises.id"))
    sequence: Mapped[int] = mapped_column(Integer)

    workout: Mapped["Workout"] = relationship(back_populates="exercises")
    exercise: Mapped["Exercise"] = relationship()
    sets: Mapped[list["WorkoutSet"]] = relationship(
        back_populates="workout_exercise",
        order_by="WorkoutSet.set_number",
        cascade="all, delete-orphan",
    )


class WorkoutSet(Base):
    __tablename__ = "workout_sets"
    __table_args__ = (
        UniqueConstraint("workout_exercise_id", "set_number", name="uq_workout_sets_number"),
        CheckConstraint("reps > 0", name="ck_workout_sets_reps"),
        CheckConstraint("weight_kg >= 0", name="ck_workout_sets_weight"),
    )

    id: Mapped[int] = mapped_column(BigInteger, primary_key=True)
    workout_exercise_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("workout_exercises.id")
    )
    set_number: Mapped[int] = mapped_column(Integer)
    reps: Mapped[int] = mapped_column(Integer)
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(7, 2))
    is_completed: Mapped[bool] = mapped_column(Boolean, server_default=text("0"))

    workout_exercise: Mapped["WorkoutExercise"] = relationship(back_populates="sets")


class WorkoutRoutine(Base):
    __tablename__ = "workout_routines"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    focus: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False,
        server_default=func.now(),
    )

    exercises: Mapped[list["RoutineExercise"]] = relationship(
        back_populates="routine",
        order_by="RoutineExercise.sequence",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class RoutineExercise(Base):
    __tablename__ = "routine_exercises"

    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )

    routine_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("workout_routines.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    exercise_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("exercises.id"),
        nullable=False,
    )

    sequence: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    target_sets: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    target_reps: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    routine: Mapped["WorkoutRoutine"] = relationship(
        back_populates="exercises",
    )

    exercise: Mapped["Exercise"] = relationship()