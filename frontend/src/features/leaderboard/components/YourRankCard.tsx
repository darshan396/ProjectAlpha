import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { formatXp, getTierProgress, withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { BoardType, Ranked, Scope } from '../types';

export default function YourRankCard({
  you,
  above,
  scope,
  total,
  board = 'xp',
}: {
  you: Ranked;
  above?: Ranked;
  scope: Scope;
  total: number;
  board?: BoardType;
}) {
  const { tier, stage } = getTierProgress(you.xp);
  const isStrength = board === 'strength';
  const gap = above
    ? isStrength
      ? Math.max(0, Math.round((above.strengthScore ?? 0) - (you.strengthScore ?? 0)))
      : Math.max(1, above.xp - you.xp + 1)
    : 0;

  return (
    <LinearGradient
      colors={[withAlpha(tier.color, 0.2), colors.surface] as const}
      style={[styles.card, { borderColor: withAlpha(tier.color, 0.5) }]}
    >
      <View style={ui.row}>
        <View style={{ gap: 2 }}>
          <Text style={ui.label}>{scope} Standing</Text>
          <Text style={styles.rank}>
            #{you.rank}
            <Text style={styles.total}> / {total}</Text>
          </Text>
        </View>
        <View style={[styles.stagePill, { borderColor: tier.color, backgroundColor: withAlpha(tier.color, 0.14) }]}>
          <Ionicons name="shield-half" size={14} color={tier.color} />
          <Text style={[styles.stageText, { color: tier.color }]}>
            {isStrength ? you.strengthTier || `${tier.name} ${stage.roman}` : `${tier.name} ${stage.roman}`}
          </Text>
        </View>
      </View>

      <Text style={ui.body}>
        {above
          ? isStrength
            ? `${gap} pts behind ${above.name} (#${above.rank}).`
            : `${formatXp(gap)} needed to pass ${above.name} (#${above.rank}).`
          : `You lead the ${scope} leaderboard!`}
      </Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rank: { color: colors.text, fontSize: 34, fontWeight: '800', fontVariant: ['tabular-nums'] },
  total: { color: colors.textMuted, fontSize: 16, fontWeight: '700' },
  stagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  stageText: { fontSize: 12, fontWeight: '800' },
});
