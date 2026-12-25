export interface TierStage {
  readonly roman: 'I' | 'II' | 'III';
  readonly name: string;
  readonly minXp: number;
}

export interface TierDefinition {
  readonly id: string;
  readonly level: number;
  readonly name: string;
  readonly finish: string;
  readonly color: string;
  readonly title: string;
  readonly tagline: string;
  readonly pillars: readonly [string, string, string];
  readonly minXp: number;
  readonly prestigeLocked: boolean;
  readonly stages: readonly [TierStage, TierStage, TierStage];
}

export const TIERS = [
  {
    id: 'bull',
    level: 1,
    name: 'Bull',
    finish: 'Bronze',
    color: '#C77B30',
    title: 'The Iron Breed',
    tagline: 'Raw potential. Forged through consistency.',
    pillars: ['Grit', 'Discipline', 'Foundation'],
    minXp: 0,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Calf', minXp: 0 },
      { roman: 'II', name: 'Young Bull', minXp: 300 },
      { roman: 'III', name: 'Iron Bull', minXp: 650 },
    ],
  },
  {
    id: 'lion',
    level: 2,
    name: 'Lion',
    finish: 'Silver',
    color: '#BFC3C9',
    title: 'The Crowned',
    tagline: 'You no longer chase respect. You command it.',
    pillars: ['Authority', 'Confidence', 'Pride'],
    minXp: 1000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Cub', minXp: 1000 },
      { roman: 'II', name: 'Young King', minXp: 2250 },
      { roman: 'III', name: 'Lionheart', minXp: 3600 },
    ],
  },
  {
    id: 'tiger',
    level: 3,
    name: 'Tiger',
    finish: 'Gold',
    color: '#F2C037',
    title: 'The War Machine',
    tagline: 'Precision meets explosive power.',
    pillars: ['Intensity', 'Speed', 'Power'],
    minXp: 5000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Striped Hunter', minXp: 5000 },
      { roman: 'II', name: 'Blood Tiger', minXp: 7300 },
      { roman: 'III', name: 'War Tiger', minXp: 9600 },
    ],
  },
  {
    id: 'crocodile',
    level: 4,
    name: 'Crocodile',
    finish: 'Jade',
    color: '#2EC46D',
    title: 'The Death Roll',
    tagline: 'Patient. Relentless. Absolutely unforgiving.',
    pillars: ['Control', 'Tenacity', 'Endurance'],
    minXp: 12000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Hatchling', minXp: 12000 },
      { roman: 'II', name: 'Swamp Stalker', minXp: 16000 },
      { roman: 'III', name: 'Death Roll', minXp: 20000 },
    ],
  },
  {
    id: 'gorilla',
    level: 5,
    name: 'Gorilla',
    finish: 'Steel',
    color: '#8593A3',
    title: 'The Unbreakable',
    tagline: 'Pure brute force. Strength without explanation.',
    pillars: ['Brute Force', 'Strength', 'Dominance'],
    minXp: 24000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Silverback', minXp: 24000 },
      { roman: 'II', name: 'Ironback', minXp: 29000 },
      { roman: 'III', name: 'War Gorilla', minXp: 34500 },
    ],
  },
  {
    id: 'bear',
    level: 6,
    name: 'Bear',
    finish: 'Glacier',
    color: '#7DD3FC',
    title: 'The Titan',
    tagline: 'An immovable force. Built to endure.',
    pillars: ['Mass', 'Resilience', 'Stability'],
    minXp: 40000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Grizzly', minXp: 40000 },
      { roman: 'II', name: 'Mountain Bear', minXp: 47000 },
      { roman: 'III', name: 'Titan Bear', minXp: 54500 },
    ],
  },
  {
    id: 'mammoth',
    level: 7,
    name: 'Mammoth',
    finish: 'Ancient',
    color: '#BFA27A',
    title: 'The Ancient One',
    tagline: 'A relic from an age when only the strongest survived.',
    pillars: ['Legacy', 'Colossal', 'Prestige'],
    minXp: 62000,
    prestigeLocked: false,
    stages: [
      { roman: 'I', name: 'Frostborn', minXp: 62000 },
      { roman: 'II', name: 'Tuskbreaker', minXp: 71000 },
      { roman: 'III', name: 'Ancient Colossus', minXp: 80500 },
    ],
  },
  {
    id: 'dragon',
    level: 8,
    name: 'Dragon',
    finish: 'Mythic',
    color: '#DC2626',
    title: 'The Sovereign',
    tagline: 'Above the food chain. You are the legend others chase.',
    pillars: ['Dominion', 'Absolute Power', 'Legend'],
    minXp: 90000,
    prestigeLocked: true,
    stages: [
      { roman: 'I', name: 'Drake', minXp: 90000 },
      { roman: 'II', name: 'Sky Tyrant', minXp: 110000 },
      { roman: 'III', name: 'Apex Dragon', minXp: 135000 },
    ],
  },
] as const satisfies readonly TierDefinition[];

export type Tier = (typeof TIERS)[number];
export type TierId = Tier['id'];
export type TierStageEntry = Tier['stages'][number];
export type StageName = TierStageEntry['name'];

export const MAX_TIER = TIERS.length;
export const MAX_EVOLUTION_XP = TIERS[TIERS.length - 1].stages[2].minXp;

export const TIER_BY_ID: Record<TierId, Tier> = TIERS.reduce(
  (acc, tier) => {
    acc[tier.id] = tier;
    return acc;
  },
  {} as Record<TierId, Tier>,
);

export interface TierMilestone {
  readonly tierId: TierId;
  readonly tierName: string;
  readonly roman: TierStage['roman'];
  readonly stageName: string;
  readonly minXp: number;
  readonly isTierPromotion: boolean;
}

export interface TierProgress {
  readonly xp: number;
  readonly tier: Tier;
  readonly stage: TierStageEntry;
  readonly stageIndex: 0 | 1 | 2;
  readonly nextStage: TierStageEntry | null;
  readonly nextTier: Tier | null;
  readonly nextMilestone: TierMilestone | null;
  readonly xpIntoTier: number;
  readonly xpToNextTier: number;
  readonly tierProgress: number;
  readonly tierProgressPercent: number;
  readonly xpToNextMilestone: number;
  readonly milestoneProgress: number;
  readonly milestoneProgressPercent: number;
  readonly isMaxRank: boolean;
}

export interface PromotionResult {
  readonly previous: TierProgress;
  readonly current: TierProgress;
  readonly tierPromoted: boolean;
  readonly stagePromoted: boolean;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const normalizeXp = (xp: number): number =>
  Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;

export function getTierById(id: TierId): Tier {
  return TIER_BY_ID[id];
}

export function getTierProgress(xp: number): TierProgress {
  const safeXp = normalizeXp(xp);
  let tierIndex = 0;

  for (let i = 0; i < TIERS.length; i += 1) {
    if (safeXp >= TIERS[i].minXp) {
      tierIndex = i;
    } else {
      break;
    }
  }

  const tier = TIERS[tierIndex];
  const nextTier = TIERS[tierIndex + 1] ?? null;

  let stageIndex: 0 | 1 | 2 = 0;
  if (safeXp >= tier.stages[2].minXp) {
    stageIndex = 2;
  } else if (safeXp >= tier.stages[1].minXp) {
    stageIndex = 1;
  }

  const stage = tier.stages[stageIndex];
  const nextStage = stageIndex < 2 ? tier.stages[stageIndex + 1] : null;

  const nextMilestone: TierMilestone | null = nextStage
    ? {
        tierId: tier.id,
        tierName: tier.name,
        roman: nextStage.roman,
        stageName: nextStage.name,
        minXp: nextStage.minXp,
        isTierPromotion: false,
      }
    : nextTier
      ? {
          tierId: nextTier.id,
          tierName: nextTier.name,
          roman: nextTier.stages[0].roman,
          stageName: nextTier.stages[0].name,
          minXp: nextTier.stages[0].minXp,
          isTierPromotion: true,
        }
      : null;

  const tierEndXp = nextTier ? nextTier.minXp : tier.stages[2].minXp;
  const tierSpan = Math.max(1, tierEndXp - tier.minXp);
  const xpIntoTier = safeXp - tier.minXp;
  const xpToNextTier = nextTier ? Math.max(0, nextTier.minXp - safeXp) : 0;
  const tierProgress = clamp(xpIntoTier / tierSpan, 0, 1);

  const milestoneSpan = nextMilestone
    ? Math.max(1, nextMilestone.minXp - stage.minXp)
    : 1;
  const xpToNextMilestone = nextMilestone
    ? Math.max(0, nextMilestone.minXp - safeXp)
    : 0;
  const milestoneProgress = nextMilestone
    ? clamp((safeXp - stage.minXp) / milestoneSpan, 0, 1)
    : 1;

  return {
    xp: safeXp,
    tier,
    stage,
    stageIndex,
    nextStage,
    nextTier,
    nextMilestone,
    xpIntoTier,
    xpToNextTier,
    tierProgress,
    tierProgressPercent: Math.round(tierProgress * 100),
    xpToNextMilestone,
    milestoneProgress,
    milestoneProgressPercent: Math.round(milestoneProgress * 100),
    isMaxRank: nextMilestone === null,
  };
}

export function didPromote(previousXp: number, nextXp: number): PromotionResult {
  const previous = getTierProgress(previousXp);
  const current = getTierProgress(nextXp);
  const tierPromoted = current.tier.level > previous.tier.level;
  const stagePromoted =
    tierPromoted || current.stageIndex > previous.stageIndex;

  return {
    previous,
    current,
    tierPromoted,
    stagePromoted,
  };
}

export function withAlpha(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) {
    return hex;
  }
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

export function formatXp(xp: number): string {
  return `${normalizeXp(xp).toLocaleString('en-US')} XP`;
}