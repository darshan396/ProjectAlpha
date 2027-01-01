import asyncio
import re

from sqlalchemy import delete, select

from src.core.database import SessionLocal, engine
from src.modules.workouts.models import Exercise

# category -> names. A name listed twice keeps its first category.
CATALOG = {
    "chest": "Barbell Bench Press|Incline Barbell Bench Press|Decline Barbell Bench Press|Dumbbell Bench Press|Incline Dumbbell Press|Decline Dumbbell Press|Dumbbell Fly|Incline Dumbbell Fly|Cable Crossover|Low-to-High Cable Fly|High-to-Low Cable Fly|Pec Deck Fly|Chest Dip|Push-Up|Incline Push-Up|Decline Push-Up|Machine Chest Press|Smith Machine Bench Press",
    "back": "Conventional Deadlift|Romanian Deadlift|Rack Pull|Barbell Row|Pendlay Row|T-Bar Row|Dumbbell Row|Chest-Supported Row|Seated Cable Row|Close-Grip Cable Row|Wide-Grip Cable Row|Lat Pulldown|Wide-Grip Lat Pulldown|Close-Grip Lat Pulldown|Reverse-Grip Lat Pulldown|Pull-Up|Chin-Up|Neutral-Grip Pull-Up|Assisted Pull-Up|Straight-Arm Pulldown|Machine Row|Inverted Row|Meadows Row|Single-Arm Cable Row",
    "shoulders": "Overhead Press|Seated Barbell Press|Seated Dumbbell Press|Arnold Press|Machine Shoulder Press|Dumbbell Lateral Raise|Cable Lateral Raise|Leaning Cable Lateral Raise|Machine Lateral Raise|Front Raise|Cable Front Raise|Rear Delt Fly|Reverse Pec Deck|Face Pull|Upright Row|Barbell Shrug|Dumbbell Shrug|Farmer's Carry",
    "biceps": "Barbell Curl|EZ-Bar Curl|Dumbbell Curl|Alternating Dumbbell Curl|Hammer Curl|Cross-Body Hammer Curl|Incline Dumbbell Curl|Preacher Curl|Machine Preacher Curl|Concentration Curl|Cable Curl|Bayesian Cable Curl|High Cable Curl|Reverse Curl|Zottman Curl|Spider Curl|Drag Curl",
    "triceps": "Close-Grip Bench Press|Skull Crusher|EZ-Bar Skull Crusher|Overhead Dumbbell Extension|Single-Arm Overhead Extension|Cable Pushdown|Rope Pushdown|Straight-Bar Pushdown|Reverse-Grip Pushdown|Cross-Body Cable Extension|Cable Overhead Extension|Dumbbell Kickback|Bench Dip|Parallel Bar Dip|Machine Triceps Extension",
    "forearms": "Wrist Curl|Reverse Wrist Curl|Behind-the-Back Wrist Curl|Reverse Barbell Curl|Wrist Roller|Farmer's Walk|Dead Hang|Towel Dead Hang|Plate Pinch|Gripper Squeeze|Finger Extension|Pronation and Supination",
    "quadriceps": "High-Bar Back Squat|Low-Bar Back Squat|Front Squat|Goblet Squat|Hack Squat|Smith Machine Squat|Leg Press|Bulgarian Split Squat|Walking Lunge|Reverse Lunge|Forward Lunge|Step-Up|Leg Extension|Sissy Squat|Heels-Elevated Squat|Belt Squat|Zercher Squat",
    "hamstrings": "Romanian Deadlift|Stiff-Leg Deadlift|Conventional Deadlift|Sumo Deadlift|Good Morning|Lying Leg Curl|Seated Leg Curl|Standing Leg Curl|Nordic Hamstring Curl|Glute-Ham Raise|Single-Leg Romanian Deadlift|Cable Pull-Through",
    "glutes": "Barbell Hip Thrust|Dumbbell Hip Thrust|Glute Bridge|Single-Leg Glute Bridge|Cable Kickback|Machine Glute Kickback|Bulgarian Split Squat|Reverse Lunge|Walking Lunge|Sumo Squat|Step-Up|Romanian Deadlift|Hip Abduction Machine|Cable Hip Abduction",
    "calves": "Standing Calf Raise|Seated Calf Raise|Leg Press Calf Raise|Smith Machine Calf Raise|Single-Leg Calf Raise|Donkey Calf Raise|Tibialis Raise",
    "core": "Crunch|Cable Crunch|Reverse Crunch|Decline Sit-Up|Hanging Knee Raise|Hanging Leg Raise|Captain's Chair Leg Raise|Ab Wheel Rollout|Plank|Side Plank|Weighted Plank|Hollow Hold|Russian Twist|Bicycle Crunch|V-Up|Mountain Climber|Dead Bug|Bird Dog|Pallof Press|Woodchopper|Cable Rotation|Dragon Flag|L-Sit",
    "traps": "Barbell Shrug|Dumbbell Shrug|Smith Machine Shrug|Cable Shrug|Upright Row|Farmer's Carry|Face Pull|Rack Pull",
    "lower_back": "Back Extension|Weighted Back Extension|Reverse Hyperextension|Good Morning|Bird Dog|Superman|Conventional Deadlift|Romanian Deadlift",
    "cardio": "Treadmill Running|Treadmill Walking|Incline Walking|Cycling|Stationary Bike|Rowing Machine|Elliptical|Stair Climber|Jump Rope|Sprinting|Swimming|Battle Ropes|Sled Push|Sled Pull|Burpees|Box Jumps|Shuttle Runs",
    "full_body_power": "Power Clean|Hang Power Clean|Clean and Jerk|Snatch|Hang Snatch|Power Snatch|Push Press|Split Jerk|High Pull|Kettlebell Swing|Kettlebell Clean|Kettlebell Snatch",
    "bodyweight": "Push-Up|Pull-Up|Chin-Up|Dip|Muscle-Up|Inverted Row|Pike Push-Up|Handstand Push-Up|Pistol Squat|Shrimp Squat|Bodyweight Squat|Jump Squat|Burpee|L-Sit|Hanging Knee Raise|Hanging Leg Raise",
}

# Names whose ID in the app differs from the name itself
APP_SLUGS = {
    "Barbell Bench Press": "bench-press",
    "Incline Barbell Bench Press": "incline-bench-press",
    "Decline Barbell Bench Press": "decline-bench-press",
    "Dumbbell Bench Press": "dumbbell-press",
    "Dumbbell Fly": "chest-fly",
    "Push-Up": "push-ups",
    "Chest Dip": "chest-dips",
    "Conventional Deadlift": "deadlift",
    "Pull-Up": "pull-ups",
    "Chin-Up": "chin-ups",
    "High-Bar Back Squat": "back-squat",
    "Walking Lunge": "walking-lunges",
    "Lying Leg Curl": "leg-curl",
    "Barbell Hip Thrust": "hip-thrust",
    "Standing Calf Raise": "calf-raise",
    "Seated Dumbbell Press": "dumbbell-shoulder-press",
    "Dumbbell Lateral Raise": "lateral-raise",
    "Dumbbell Shrug": "shrugs",
    "Cable Pushdown": "tricep-pushdown",
    "Skull Crusher": "skull-crushers",
    "Cable Overhead Extension": "overhead-tricep-extension",
    "Crunch": "crunches",
}

TIMED = {"Plank", "Side Plank", "Weighted Plank", "Hollow Hold", "Dead Hang", "Towel Dead Hang", "L-Sit"}

# First match wins, so the more specific words come first
EQUIPMENT = [
    ("kettlebell", "kettlebell"), ("smith machine", "smith_machine"), ("dumbbell", "dumbbell"),
    ("cable|woodchopper|pallof|pushdown|pulldown|face pull", "cable"),
    ("machine|pec deck|leg press|hack squat|leg extension|leg curl|calf raise", "machine"),
    ("treadmill", "treadmill"), ("cycling|stationary bike", "bike"), ("elliptical", "elliptical"),
    ("stair climber", "stair_climber"), ("sled", "sled"), ("battle ropes", "battle_ropes"),
    ("swimming", "pool"), ("jump rope", "jump_rope"), ("gripper", "hand_gripper"),
    ("plate pinch", "weight_plate"), ("wrist roller", "wrist_roller"),
    ("barbell|ez-bar|bench press|deadlift|overhead press|skull crusher|preacher|bar back|"
     "front squat|zercher|pendlay|rack pull|good morning|clean|snatch|jerk|push press|"
     "high pull|hip thrust|t-bar", "barbell"),
    ("pull-up|chin-up|dead hang|hanging|captain|dip|push-up|plank|burpee|muscle-up|l-sit|"
     "pistol|shrimp|bodyweight|inverted row|mountain climber|bird dog|dead bug|superman|"
     "dragon flag|v-up|crunch|sit-up|back extension|russian twist|ab wheel", "bodyweight"),
    ("arnold|front raise|rear delt|hammer curl|concentration|zottman|wrist curl|lunge|split squat|"
     "step-up|farmer|overhead extension|goblet", "dumbbell"),
    ("nordic|glute bridge|sissy|sprinting|box jumps|jump squat|shuttle", "bodyweight"),
    ("reverse curl|drag curl", "barbell"),
    ("incline walking", "treadmill"),
]

PATTERNS = [
    ("leg extension|finger extension|leg curl", "isolation"),
    ("deadlift|good morning|pull-through|hip thrust|glute bridge|back extension", "hinge"),
    ("squat|lunge|leg press|step-up", "squat"),
    ("bench press|chest press|push-up|dip|pushdown|push press|overhead press|shoulder press|"
     "skull crusher|extension", "push"),
    ("row|pull-up|chin-up|pulldown|curl|face pull|high pull", "pull"),
    ("farmer|carry|dead hang|plate pinch|wrist roller|gripper", "carry"),
    ("rotation|woodchopper|russian twist", "rotation"),
]

ISOLATION = ("fly|lateral raise|front raise|curl|leg extension|calf raise|kickback|pushdown|"
             "skull crusher|pec deck|crunch|tibialis|abduction|finger extension|gripper|shrug")


def first_match(name: str, rules: list, default: str) -> str:
    return next((value for words, value in rules if re.search(words, name.lower())), default)


def to_slug(name: str) -> str:
    return APP_SLUGS.get(name) or re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def build_rows() -> list[dict]:
    rows = {}
    for category, names in CATALOG.items():
        for name in names.split("|"):
            if name in rows:
                continue
            kind = "time" if name in TIMED else "cardio" if category == "cardio" else "reps"
            rows[name] = {
                "name": name,
                "slug": to_slug(name),
                "primary_muscle": category,
                "secondary_muscles": [],
                "equipment": first_match(name, EQUIPMENT, "varies"),
                "exercise_type": kind,
                "movement_pattern": first_match(name, PATTERNS, "isolation"),
                "is_compound": category != "cardio" and not re.search(ISOLATION, name.lower()),
            }
    return list(rows.values())


async def main():
    rows = build_rows()
    try:
        async with SessionLocal() as session:
            # Remove anything outside this list (such as the earlier 52-exercise seed)
            await session.execute(delete(Exercise).where(Exercise.name.not_in([r["name"] for r in rows])))

            existing = {e.name: e for e in await session.scalars(select(Exercise))}
            for row in rows:
                if row["name"] in existing:
                    for key, value in row.items():
                        setattr(existing[row["name"]], key, value)
                else:
                    session.add(Exercise(**row))
            await session.commit()
            print(f"Seeded {len(rows)} exercises.")
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())