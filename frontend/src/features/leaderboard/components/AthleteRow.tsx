import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RankBox from '../../../components/RankBox';
import { formatXp, getTierProgress } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import type { BoardType, Ranked } from '../types';

const getMedalColor = (rank: number): string | null => {
  if (rank === 1) return colors.gold;
  if (rank === 2) return colors.silver;
  if (rank === 3) return colors.bronze;
  return null;
};

export default function AthleteRow({
  athlete,
  board = 'xp',
}: {
  athlete: Ranked;
  board?: BoardType;
}) {
  const medal = getMedalColor(athlete.rank);
  const { tier } = getTierProgress(athlete.xp);
  const isStrength = board === 'strength';

  return (
    <View
      style={[
        ui.card,
        styles.row,
        athlete.isYou && styles.youRow,
        !athlete.isYou && medal ? { borderColor: medal } : null,
      ]}
    >
      <View style={styles.rankWrap}>
        <Text
          style={[
            styles.rankText,
            medal ? { color: medal } : null,
            athlete.isYou ? { color: colors.volt } : null,
          ]}
        >
          #{athlete.rank}
        </Text>
      </View>

      <View style={styles.info}>
        <Text style={ui.h2} numberOfLines={1}>
          {athlete.name}
          {athlete.isYou ? ' (You)' : ''}
        </Text>
        <Text style={[styles.xp, { color: isStrength ? colors.cyan : tier.color }]}>
          {isStrength
            ? `${Math.round(athlete.strengthScore ?? 0)} strength pts`
            : formatXp(athlete.xp)}
        </Text>
      </View>

      <RankBox xp={athlete.xp} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  youRow: { backgroundColor: colors.voltDim, borderColor: colors.voltBorder },
  rankWrap: { width: 38, alignItems: 'center' },
  rankText: { color: colors.textSecondary, fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  info: { flex: 1, gap: 2 },
  xp: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
