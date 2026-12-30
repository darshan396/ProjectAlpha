import re
import asyncio
from sqlalchemy import select

from src.core.database import SessionLocal
from src.modules.workouts.models import Exercise


# Each category is used as the exercise's primary_muscle display category.
# Duplicate exercise names across categories are inserted only once; the
# first occurrence determines the primary category.
EXERCISES_BY_CATEGORY = {
    "chest": [
        "Barbell Bench Press", "Incline Barbell Bench Press",
        "Decline Barbell Bench Press", "Dumbbell Bench Press",
        "Incline Dumbbell Press", "Decline Dumbbell Press",
        "Dumbbell Fly", "Incline Dumbbell Fly", "Cable Crossover",
        "Low-to-High Cable Fly", "High-to-Low Cable Fly", "Pec Deck Fly",
        "Chest Dip", "Push-Up", "Incline Push-Up", "Decline Push-Up",
        "Machine Chest Press", "Smith Machine Bench Press",
    ],
    "back": [
        "Conventional Deadlift", "Romanian Deadlift", "Rack Pull",
        "Barbell Row", "Pendlay Row", "T-Bar Row", "Dumbbell Row",
        "Chest-Supported Row", "Seated Cable Row", "Close-Grip Cable Row",
        "Wide-Grip Cable Row", "Lat Pulldown", "Wide-Grip Lat Pulldown",
        "Close-Grip Lat Pulldown", "Reverse-Grip Lat Pulldown", "Pull-Up",
        "Chin-Up", "Neutral-Grip Pull-Up", "Assisted Pull-Up",
        "Straight-Arm Pulldown", "Machine Row", "Inverted Row",
        "Meadows Row", "Single-Arm Cable Row",
    ],
    "shoulders": [
        "Overhead Press", "Seated Barbell Press", "Seated Dumbbell Press",
        "Arnold Press", "Machine Shoulder Press", "Dumbbell Lateral Raise",
        "Cable Lateral Raise", "Leaning Cable Lateral Raise",
        "Machine Lateral Raise", "Front Raise", "Cable Front Raise",
        "Rear Delt Fly", "Reverse Pec Deck", "Face Pull", "Upright Row",
        "Barbell Shrug", "Dumbbell Shrug", "Farmer's Carry",
    ],
    "biceps": [
        "Barbell Curl", "EZ-Bar Curl", "Dumbbell Curl",
        "Alternating Dumbbell Curl", "Hammer Curl", "Cross-Body Hammer Curl",
        "Incline Dumbbell Curl", "Preacher Curl", "Machine Preacher Curl",
        "Concentration Curl", "Cable Curl", "Bayesian Cable Curl",
        "High Cable Curl", "Reverse Curl", "Zottman Curl", "Spider Curl",
        "Drag Curl",
    ],
    "triceps": [
        "Close-Grip Bench Press", "Skull Crusher", "EZ-Bar Skull Crusher",
        "Overhead Dumbbell Extension", "Single-Arm Overhead Extension",
        "Cable Pushdown", "Rope Pushdown", "Straight-Bar Pushdown",
        "Reverse-Grip Pushdown", "Cross-Body Cable Extension",
        "Cable Overhead Extension", "Dumbbell Kickback", "Bench Dip",
        "Parallel Bar Dip", "Machine Triceps Extension",
    ],
    "forearms": [
        "Wrist Curl", "Reverse Wrist Curl", "Behind-the-Back Wrist Curl",
        "Reverse Barbell Curl", "Wrist Roller", "Farmer's Walk",
        "Dead Hang", "Towel Dead Hang", "Plate Pinch", "Gripper Squeeze",
        "Finger Extension", "Pronation and Supination",
    ],
    "quadriceps": [
        "High-Bar Back Squat", "Low-Bar Back Squat", "Front Squat",
        "Goblet Squat", "Hack Squat", "Smith Machine Squat", "Leg Press",
        "Bulgarian Split Squat", "Walking Lunge", "Reverse Lunge",
        "Forward Lunge", "Step-Up", "Leg Extension", "Sissy Squat",
        "Heels-Elevated Squat", "Belt Squat", "Zercher Squat",
    ],
    "hamstrings": [
        "Romanian Deadlift", "Stiff-Leg Deadlift", "Conventional Deadlift",
        "Sumo Deadlift", "Good Morning", "Lying Leg Curl",
        "Seated Leg Curl", "Standing Leg Curl", "Nordic Hamstring Curl",
        "Glute-Ham Raise", "Single-Leg Romanian Deadlift",
        "Cable Pull-Through",
    ],
    "glutes": [
        "Barbell Hip Thrust", "Dumbbell Hip Thrust", "Glute Bridge",
        "Single-Leg Glute Bridge", "Cable Kickback", "Machine Glute Kickback",
        "Bulgarian Split Squat", "Reverse Lunge", "Walking Lunge",
        "Sumo Squat", "Step-Up", "Romanian Deadlift",
        "Hip Abduction Machine", "Cable Hip Abduction",
    ],
    "calves": [
        "Standing Calf Raise", "Seated Calf Raise",
        "Leg Press Calf Raise", "Smith Machine Calf Raise",
        "Single-Leg Calf Raise", "Donkey Calf Raise", "Tibialis Raise",
    ],
    "core": [
        "Crunch", "Cable Crunch", "Reverse Crunch", "Decline Sit-Up",
        "Hanging Knee Raise", "Hanging Leg Raise",
        "Captain's Chair Leg Raise", "Ab Wheel Rollout", "Plank",
        "Side Plank", "Weighted Plank", "Russian Twist", "Bicycle Crunch",
        "V-Up", "Mountain Climber", "Dead Bug", "Bird Dog", "Pallof Press",
        "Woodchopper", "Cable Rotation", "Dragon Flag", "L-Sit",
    ],
    "traps": [
        "Barbell Shrug", "Dumbbell Shrug", "Smith Machine Shrug",
        "Cable Shrug", "Upright Row", "Farmer's Carry", "Face Pull",
        "Rack Pull",
    ],
    "lower_back": [
        "Back Extension", "Weighted Back Extension",
        "Reverse Hyperextension", "Good Morning", "Bird Dog", "Superman",
        "Conventional Deadlift", "Romanian Deadlift",
    ],
    "cardio": [
        "Treadmill Running", "Treadmill Walking", "Incline Walking",
        "Cycling", "Stationary Bike", "Rowing Machine", "Elliptical",
        "Stair Climber", "Jump Rope", "Sprinting", "Swimming",
        "Battle Ropes", "Sled Push", "Sled Pull", "Burpees", "Box Jumps",
        "Shuttle Runs",
    ],
    "full_body_power": [
        "Power Clean", "Hang Power Clean", "Clean and Jerk", "Snatch",
        "Hang Snatch", "Power Snatch", "Push Press", "Split Jerk",
        "High Pull", "Kettlebell Swing", "Kettlebell Clean",
        "Kettlebell Snatch",
    ],
    "bodyweight": [
        "Push-Up", "Pull-Up", "Chin-Up", "Dip", "Muscle-Up",
        "Inverted Row", "Pike Push-Up", "Handstand Push-Up",
        "Pistol Squat", "Shrimp Squat", "Bodyweight Squat", "Jump Squat",
        "Burpee", "L-Sit", "Hanging Knee Raise", "Hanging Leg Raise",
    ],
}


def infer_equipment(name: str) -> str:
    n = name.lower()
    checks = [
        (("treadmill",), "treadmill"),
        (("stationary bike", "cycling"), "bike"),
        (("rowing machine",), "rowing_machine"),
        (("elliptical",), "elliptical"),
        (("stair climber",), "stair_climber"),
        (("barbell", "ez-bar", "high-bar", "low-bar", "zercher",
          "pendlay", "rack pull", "good morning", "power clean",
          "hang power clean", "clean and jerk", "snatch", "split jerk",
          "push press", "high pull"), "barbell"),
        (("dumbbell",), "dumbbell"),
        (("cable", "woodchopper", "pallof press"), "cable"),
        (("machine", "pec deck", "leg press", "hack squat",
          "stair climber"), "machine"),
        (("smith machine",), "smith_machine"),
        (("kettlebell",), "kettlebell"),
        (("sled",), "sled"),
        (("battle ropes",), "battle_ropes"),
        (("swimming",), "pool"),
        (("gripper",), "hand_gripper"),
        (("plate pinch",), "weight_plate"),
        (("wrist roller",), "wrist_roller"),
        (("jump rope",), "jump_rope"),
        (("pull-up", "chin-up", "dead hang", "hanging",
          "captain's chair", "dip", "push-up", "plank", "burpee",
          "muscle-up", "l-sit", "pistol squat", "shrimp squat",
          "bodyweight", "inverted row", "mountain climber",
          "bird dog", "dead bug", "superman", "dragon flag",
          "v-up", "bicycle crunch", "crunch", "sit-up"), "bodyweight"),
    ]
    for needles, equipment in checks:
        if any(token in n for token in needles):
            return equipment
    return "varies"


def infer_type(name: str, category: str) -> str:
    n = name.lower()
    if category == "cardio":
        return "cardio"
    if any(x in n for x in ("box jump", "jump squat", "burpee", "shuttle run")):
        return "plyometric" if "jump" in n or "burpee" in n else "conditioning"
    if category == "full_body_power":
        return "olympic" if any(x in n for x in (
            "clean", "snatch", "jerk", "high pull"
        )) else "power"
    if any(x in n for x in ("farmer", "sled", "battle rope", "sprint")):
        return "conditioning"
    return "strength"


def infer_pattern(name: str, category: str) -> str:
    n = name.lower()
    if any(x in n for x in ("deadlift", "good morning", "pull-through",
                             "hip thrust", "glute bridge", "back extension")):
        return "hinge"
    if any(x in n for x in ("squat", "lunge", "leg press", "step-up",
                             "pistol", "sissy")):
        return "squat"
    if any(x in n for x in ("bench press", "chest press", "push-up",
                             "dip", "pushdown", "push press",
                             "overhead press", "shoulder press",
                             "skull crusher", "extension")):
        return "push"
    if any(x in n for x in ("row", "pull-up", "chin-up", "pulldown",
                             "curl", "face pull", "high pull")):
        return "pull"
    if any(x in n for x in ("farmer", "carry", "dead hang", "plate pinch",
                             "wrist roller", "gripper")):
        return "carry"
    if any(x in n for x in ("rotation", "woodchopper", "russian twist")):
        return "rotation"
    if category == "cardio":
        return "cardio"
    if category in ("core", "lower_back"):
        return "core"
    if category in ("calves",):
        return "calf_raise"
    if category in ("forearms",):
        return "grip"
    return "isolation"


def infer_compound(name: str, category: str) -> bool:
    n = name.lower()
    isolation_terms = (
        "fly", "lateral raise", "front raise", "curl", "leg extension",
        "leg curl", "calf raise", "wrist curl", "kickback", "pushdown",
        "skull crusher", "pec deck", "crunch", "tibialis raise",
        "hip abduction", "finger extension", "gripper squeeze",
    )
    if any(term in n for term in isolation_terms):
        return False
    if category == "cardio":
        return False
    return True


def build_seed_rows():
    rows_by_name = {}
    for category, names in EXERCISES_BY_CATEGORY.items():
        for name in names:
            # Preserve the first category for duplicate names.
            rows_by_name.setdefault(name, {
                "name": name,
                "primary_muscle": category,
            })

    rows = []
    for item in rows_by_name.values():
        name = item["name"]
        category = item["primary_muscle"]
        rows.append({
            **item,
            "secondary_muscles": [],
            "equipment": infer_equipment(name),
            "exercise_type": infer_type(name, category),
            "movement_pattern": infer_pattern(name, category),
            "is_compound": infer_compound(name, category),
        })
    return rows


async def seed_exercises():
    inserted = 0
    skipped = 0

    async with SessionLocal() as session:
        try:
            rows = build_seed_rows()

            result = await session.scalars(select(Exercise.name))
            existing_names = set(result.all())

            for row in rows:
                if row["name"] in existing_names:
                    skipped += 1
                    continue

                session.add(Exercise(**row))
                existing_names.add(row["name"])
                inserted += 1

            await session.commit()

            print(
                f"Exercise seeding complete: "
                f"{inserted} inserted, {skipped} already existed."
            )
            print(f"Total unique exercises in seed catalogue: {len(rows)}")

        except Exception:
            await session.rollback()
            raise

if __name__ == "__main__":
    asyncio.run(seed_exercises())