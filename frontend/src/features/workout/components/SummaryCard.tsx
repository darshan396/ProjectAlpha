import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import { formatDuration, formatWeight } from '../../../utils/format';
import type { Receipt } from '../types';

const countReps = (data: Receipt): number => {
  if (typeof data.totalReps === 'number') return data.totalReps;
  let total = 0;
  for (const e of data.exercises) {
    const def = EXERCISE_BY_ID[e.exerciseId];
    if (def && def.type !== 'reps') continue;
    for (const s of e.sets) {
      if (s.done) total += s.reps;
    }
  }
  return total;
};

export default function SummaryCard({
  data,
  elapsedSec,
}: {
  data: Receipt;
  elapsedSec?: number;
}) {
  const unit = usePreferences((s) => s.unit);
  const seconds = elapsedSec ?? data.durationSec ?? 0;
  const totalReps = countReps(data);
  const isRunning = elapsedSec !== undefined && elapsedSec > 0;

  return (
    <LinearGradient
      colors={[colors.surfaceElevated, colors.surface] as const}
      style={[styles.card, isRunning && styles.cardActive]}
    >
      <View style={styles.topRow}>
        <View style={styles.timerPill}>
          <View style={[styles.dot, isRunning && styles.dotLive]} />
          <Ionicons
            name="time-outline"
            size={15}
            color={isRunning ? colors.text : colors.textMuted}
          />
          <Text style={styles.timerValue}>{formatDuration(seconds)}</Text>
          <Text style={styles.timerLabel}>TIMER</Text>
        </View>

        <View style={styles.xpBadge}>
          <Ionicons name="flash" size={14} color={colors.volt} />
          <Text style={styles.xpValue}>+{data.xp} XP</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.metricsRow}>
        <View style={styles.metricCell}>
          <View style={styles.metricHeader}>
            <Ionicons name="barbell-outline" size={13} color={colors.cyan} />
            <Text style={ui.label}>Volume</Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.cyan }]} numberOfLines={1}>
            {formatWeight(data.volumeKg, unit)}
          </Text>
        </View>

        <View style={styles.vDivider} />

        <View style={styles.metricCell}>
          <View style={styles.metricHeader}>
            <Ionicons name="checkmark-done" size={13} color={colors.volt} />
            <Text style={ui.label}>Sets</Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.volt }]}>{data.sets}</Text>
        </View>

        <View style={styles.vDivider} />

        <View style={styles.metricCell}>
          <View style={styles.metricHeader}>
            <Ionicons name="repeat" size={13} color={colors.text} />
            <Text style={ui.label}>Reps</Text>
          </View>
          <Text style={styles.metricValue}>{totalReps}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardActive: {
    borderColor: colors.voltBorder,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.textMuted,
  },
  dotLive: {
    backgroundColor: colors.success,
  },
  timerValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.voltDim,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  xpValue: {
    color: colors.volt,
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 2,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  vDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
});
