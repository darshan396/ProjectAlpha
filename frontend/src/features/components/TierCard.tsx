import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getTierProgress, withAlpha } from '../../constants/tiers';
import { COLORS } from '../../theme/colors';
import { RADIUS, SPACING, createGlow } from '../../theme/spacing';
import { FONT_WEIGHT, TYPOGRAPHY } from '../../theme/typography';
import { formatRank, formatWeight, formatXp } from '../../utils/format';
import type { WeightUnit } from '../../utils/units';
import type {
  DetailSheetType,
  ProfileRankSummary,
  StreakSummary,
} from '../profile/types';

export interface TierCardProps {
  rank: ProfileRankSummary;
  streak: StreakSummary;
  weightUnit: WeightUnit;
  onOpenSheet: (sheet: DetailSheetType) => void;
}

export function TierCard({
  rank,
  streak,
  weightUnit,
  onOpenSheet,
}: TierCardProps) {
  const progress = getTierProgress(rank.lifetimeXp);
  const milestoneText = progress.nextMilestone
    ? `${formatXp(progress.xpToNextMilestone)} to ${progress.nextMilestone.tierName} ${progress.nextMilestone.roman} (${progress.nextMilestone.stageName})`
    : `${progress.stage.name} • Max Evolution`;

  const kpiItems: Array<{
    sheet: DetailSheetType;
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    value: string;
    sub: string;
    accent: string;
  }> = [
    {
      sheet: 'streak',
      icon: 'flame',
      label: 'Max Streak',
      value: `${streak.maxWeeks} wks`,
      sub: `${streak.currentWeeks}w active • ${streak.completedThisWeek}/${streak.weeklyGoal}`,
      accent: COLORS.warning,
    },
    {
      sheet: 'rank',
      icon: 'trophy',
      label: 'Best Rank',
      value: formatRank(rank.bestRank),
      sub: `Season ${rank.seasonNumber}`,
      accent: COLORS.volt,
    },
    {
      sheet: 'league',
      icon: 'shield-checkmark',
      label: 'League',
      value: rank.leagueName.replace(' Division', ''),
      sub: `${progress.tier.name} ${progress.stage.roman}`,
      accent: progress.tier.color,
    },
    {
      sheet: 'pr',
      icon: 'barbell',
      label: 'PR',
      value: formatWeight(rank.primaryPrWeightKg, weightUnit),
      sub: rank.primaryPrLabel,
      accent: COLORS.cyan,
    },
  ];

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={[COLORS.volt, '#A4E600']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.pill, createGlow(COLORS.volt, 0.5, 10, 6)]}>
        <Ionicons name="flash" size={11} color={COLORS.textOnVolt} />
        <Text style={styles.pillText}>RANKING TIER: NEON VOLT</Text>
      </LinearGradient>

      <View style={[styles.card, createGlow(COLORS.volt, 0.2, 12, 5)]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.stageTitle}>
              {progress.tier.name} {progress.stage.roman} •{' '}
              {progress.stage.name}
            </Text>
            <Text style={styles.tagline}>{progress.tier.title}</Text>
          </View>
          <View
            style={[
              styles.finishBadge,
              {
                borderColor: progress.tier.color,
                backgroundColor: withAlpha(progress.tier.color, 0.14),
              },
            ]}>
            <Text
              style={[styles.finishText, { color: progress.tier.color }]}>
              {progress.tier.finish.toUpperCase()}
            </Text>
          </View>
        </View>

        <View style={styles.kpiGrid}>
          {kpiItems.map((item) => (
            <TouchableOpacity
              key={item.sheet}
              activeOpacity={0.8}
              style={styles.kpiTile}
              onPress={() => onOpenSheet(item.sheet)}>
              <View style={styles.kpiTop}>
                <Ionicons name={item.icon} size={13} color={item.accent} />
                <Text style={styles.kpiLabel}>{item.label}</Text>
              </View>
              <Text style={styles.kpiValue} numberOfLines={1}>
                {item.value}
              </Text>
              <Text style={styles.kpiSub} numberOfLines={1}>
                {item.sub}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>
              Season {rank.seasonNumber} • Top {rank.percentile}%
            </Text>
            <Text style={styles.progressAccent}>
              +{rank.pointsAheadOfNext} pts ahead of #2
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress.milestoneProgressPercent}%` },
              ]}
            />
          </View>

          <View style={styles.progressFooter}>
            <Text style={styles.milestoneText} numberOfLines={1}>
              {milestoneText}
            </Text>
            <Text style={styles.percentText}>
              {progress.milestoneProgressPercent}%
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    paddingTop: 11,
    marginBottom: SPACING.base,
  },
  pill: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    zIndex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pillText: {
    ...TYPOGRAPHY.badge,
    fontSize: 10.5,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1.5,
    borderColor: COLORS.volt,
    paddingHorizontal: SPACING.md,
    paddingTop: 22,
    paddingBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  stageTitle: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
  },
  tagline: {
    fontSize: 11.5,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  finishBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  finishText: {
    fontSize: 9.5,
    fontWeight: FONT_WEIGHT.black,
    letterSpacing: 0.7,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  kpiTile: {
    width: '48.6%',
    flexGrow: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 2,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  kpiLabel: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  kpiSub: {
    fontSize: 10.5,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
  },
  progressSection: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressTitle: {
    fontSize: 11.5,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.textPrimary,
  },
  progressAccent: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.volt,
  },
  progressTrack: {
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceElevated,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.volt,
  },
  progressFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: SPACING.sm,
  },
  milestoneText: {
    flex: 1,
    fontSize: 11,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },
  percentText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.volt,
  },
});