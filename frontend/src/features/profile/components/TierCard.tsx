import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { formatXp, getTierProgress, withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

export default function TierCard({
  xp,
  rankTitle,
  strengthTier,
  onPress,
}: {
  xp: number;
  rankTitle?: string | null;
  strengthTier?: string | null;
  onPress: () => void;
}) {
  const p = getTierProgress(xp);
  const heading = rankTitle || `${p.tier.name} ${p.stage.roman}`;

  return (
    <Pressable onPress={onPress}>
      <LinearGradient
        colors={[withAlpha(p.tier.color, 0.18), colors.surface] as const}
        style={[styles.card, { borderColor: withAlpha(p.tier.color, 0.55) }]}
      >
        <View style={ui.row}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={ui.label}>
              Tier {p.tier.level} · {p.tier.finish}
              {strengthTier ? ` · Strength: ${strengthTier}` : ''}
            </Text>
            <Text style={[ui.title, { color: p.tier.color }]}>{heading}</Text>
          </View>
          <View style={styles.arrow}>
            <Text style={styles.roadmapLabel}>Ranks</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </View>
        </View>

        <Text style={ui.body}>{p.tier.tagline}</Text>

        <View style={styles.pillars}>
          {p.tier.pillars.map((pillar) => (
            <View
              key={pillar}
              style={[
                styles.pillarChip,
                {
                  borderColor: withAlpha(p.tier.color, 0.35),
                  backgroundColor: withAlpha(p.tier.color, 0.1),
                },
              ]}
            >
              <Text style={[styles.pillarText, { color: p.tier.color }]}>{pillar}</Text>
            </View>
          ))}
        </View>

        <View style={styles.barWrap}>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${p.milestoneProgressPercent}%`, backgroundColor: p.tier.color },
              ]}
            />
          </View>
          <View style={ui.row}>
            <Text style={ui.muted}>
              {p.nextMilestone
                ? `${formatXp(p.xpToNextMilestone)} to ${p.nextMilestone.stageName}`
                : 'Top rank reached'}
            </Text>
            <Text style={[styles.pct, { color: p.tier.color }]}>
              {p.milestoneProgressPercent}%
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  arrow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  roadmapLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  pillars: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pillarChip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  pillarText: { fontSize: 11, fontWeight: '700' },
  barWrap: { gap: 6, marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  pct: { fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
});