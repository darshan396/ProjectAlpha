import asyncio 
from src.modules.tiers.models import Tier, TierStage
from src.core.database import SessionLocal, engine

TIERS = [
    {"id": 1, "name": "Bull", "finish": "Bronze", "archetype": "The Iron Breed",
     "pillars": ["Grit", "Discipline", "Foundation"], "color_hex": "#CD7F32"},
    {"id": 2, "name": "Lion", "finish": "Silver", "archetype": "The Crowned",
     "pillars": ["Authority", "Confidence", "Pride"], "color_hex": "#C0C0C0"},
    {"id": 3, "name": "Tiger", "finish": "Gold", "archetype": "The War Machine",
     "pillars": ["Intensity", "Speed", "Power"], "color_hex": "#FFD700"},
    {"id": 4, "name": "Crocodile", "finish": "Jade", "archetype": "The Death Roll",
     "pillars": ["Control", "Tenacity", "Endurance"], "color_hex": "#00A86B"},
    {"id": 5, "name": "Gorilla", "finish": "Steel", "archetype": "The Unbreakable",
     "pillars": ["Brute Force", "Strength", "Dominance"], "color_hex": "#71797E"},
    {"id": 6, "name": "Bear", "finish": "Glacier", "archetype": "The Titan",
     "pillars": ["Mass", "Resilience", "Stability"], "color_hex": "#80C7E8"},
    {"id": 7, "name": "Mammoth", "finish": "Ancient", "archetype": "The Ancient One",
     "pillars": ["Legacy", "Colossal", "Prestige"], "color_hex": "#A89070"},
    {"id": 8, "name": "Dragon", "finish": "Mythic", "archetype": "The Sovereign",
     "pillars": ["Dominion", "Absolute Power", "Legend"], "color_hex": "#B22222"},
]

TIER_STAGES = [
    {"id": 1, "tier_id": 1, "stage": 1, "title": "Calf", "min_xp": 0},
    {"id": 2, "tier_id": 1, "stage": 2, "title": "Young Bull", "min_xp": 300},
    {"id": 3, "tier_id": 1, "stage": 3, "title": "Iron Bull", "min_xp": 650},
    {"id": 4, "tier_id": 2, "stage": 1, "title": "Cub", "min_xp": 1000},
    {"id": 5, "tier_id": 2, "stage": 2, "title": "Young King", "min_xp": 2250},
    {"id": 6, "tier_id": 2, "stage": 3, "title": "Lionheart", "min_xp": 3600},
    {"id": 7, "tier_id": 3, "stage": 1, "title": "Striped Hunter", "min_xp": 5000},
    {"id": 8, "tier_id": 3, "stage": 2, "title": "Blood Tiger", "min_xp": 7300},
    {"id": 9, "tier_id": 3, "stage": 3, "title": "War Tiger", "min_xp": 9600},
    {"id": 10, "tier_id": 4, "stage": 1, "title": "Hatchling", "min_xp": 12000},
    {"id": 11, "tier_id": 4, "stage": 2, "title": "Swamp Stalker", "min_xp": 16000},
    {"id": 12, "tier_id": 4, "stage": 3, "title": "Death Roll", "min_xp": 20000},
    {"id": 13, "tier_id": 5, "stage": 1, "title": "Silverback", "min_xp": 24000},
    {"id": 14, "tier_id": 5, "stage": 2, "title": "Ironback", "min_xp": 29000},
    {"id": 15, "tier_id": 5, "stage": 3, "title": "War Gorilla", "min_xp": 34500},
    {"id": 16, "tier_id": 6, "stage": 1, "title": "Grizzly", "min_xp": 40000},
    {"id": 17, "tier_id": 6, "stage": 2, "title": "Mountain Bear", "min_xp": 47000},
    {"id": 18, "tier_id": 6, "stage": 3, "title": "Titan Bear", "min_xp": 54500},
    {"id": 19, "tier_id": 7, "stage": 1, "title": "Frostborn", "min_xp": 62000},
    {"id": 20, "tier_id": 7, "stage": 2, "title": "Tuskbreaker", "min_xp": 71000},
    {"id": 21, "tier_id": 7, "stage": 3, "title": "Ancient Colossus", "min_xp": 80500},
    {"id": 22, "tier_id": 8, "stage": 1, "title": "Drake", "min_xp": 90000},
    {"id": 23, "tier_id": 8, "stage": 2, "title": "Sky Tyrant", "min_xp": 110000},
    {"id": 24, "tier_id": 8, "stage": 3, "title": "Apex Dragon", "min_xp": 135000},
]

async def seed_tiers():
    async with SessionLocal() as session:
        for data in TIERS: 
            await session.merge(Tier(**data))
        await session.commit()
        await session.flush()

        
        for data in TIER_STAGES: 
            await session.merge(TierStage(**data))
        await session.commit()
        await session.flush()

    print(f"Seeded {len(TIERS)} tiers and {len(TIER_STAGES)} stages.")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(seed_tiers())