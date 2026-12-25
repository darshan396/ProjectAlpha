import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { formatDuration } from '../../../utils/format';

interface RestTimerBannerProps {
  label: string;
  remaining: number;
  total: number;
  onAdjust: (delta: number) => void;
  onSkip: () => void;
}

export default function RestTimerBanner({
  label,
  remaining,
  total,
  onAdjust,
  onSkip,
}: RestTimerBannerProps) {
  const safeTotal = Math.max(1, total);
  const progress = Math.min(1, Math.max(0, remaining / safeTotal));
  const done = remaining <= 0;

  return (
    <View style={[styles.wrap, done && styles.wrapDone]}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Ionicons
            name={done ? 'checkmark-circle' : 'timer-outline'}
            size={18}
            color={done ? colors.success : colors.volt}
          />
          <View>
            <Text style={styles.kicker}>{done ? 'REST COMPLETE' : 'REST TIMER'}</Text>
            <Text style={styles.label} numberOfLines={1}>
              {label}
            </Text>
          </View>
        </View>
        <Text style={[styles.clock, done && styles.clockDone]}>
          {done ? 'GO!' : formatDuration(remaining)}
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${Math.round(progress * 100)}%`,
              backgroundColor: done ? colors.success : colors.volt,
            },
          ]}
        />
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.btn} onPress={() => onAdjust(-15)}>
          <Text style={styles.btnText}>-15s</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={() => onAdjust(15)}>
          <Text style={styles.btnText}>+15s</Text>
        </Pressable>
        <Pressable style={[styles.btn, styles.skipBtn]} onPress={onSkip}>
          <Text style={[styles.btnText, styles.skipText]}>{done ? 'Dismiss' : 'Skip'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    padding: spacing.md,
    gap: spacing.sm,
  },
  wrapDone: { borderColor: colors.success },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  kicker: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700' },
  clock: { color: colors.volt, fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  clockDone: { color: colors.success },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  actions: { flexDirection: 'row', gap: spacing.sm },
  btn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 7,
    alignItems: 'center',
  },
  btnText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  skipBtn: { backgroundColor: colors.voltDim, borderColor: colors.voltBorder },
  skipText: { color: colors.volt },
});
