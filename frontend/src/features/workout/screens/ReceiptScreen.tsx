import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import { didPromote, formatXp, withAlpha } from '../../../constants/tiers';
import type { AppStackParams } from '../../../navigation/types';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import { formatDate, formatWeight } from '../../../utils/format';
import SummaryCard from '../components/SummaryCard';

export default function ReceiptScreen({
  route,
  navigation,
}: NativeStackScreenProps<AppStackParams, 'Receipt'>) {
  const { receipt } = route.params;
  const unit = usePreferences((s) => s.unit);
  const prSet = new Set(receipt.prs ?? []);
  const promotion =
    typeof receipt.prevXp === 'number'
      ? didPromote(receipt.prevXp, receipt.prevXp + receipt.xp)
      : null;

  return (
    <ScrollView style={ui.screen} contentContainerStyle={styles.content}>
      <LinearGradient
        colors={[colors.voltDim, colors.surface] as const}
        style={styles.hero}
      >
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={28} color={colors.black} />
        </View>
        <Text style={ui.title}>{receipt.title ?? 'Workout complete'}</Text>
        <Text style={ui.body}>{formatDate(receipt.date)}</Text>
        <View style={styles.xpPill}>
          <Ionicons name="flash" size={14} color={colors.volt} />
          <Text style={styles.xpText}>+{formatXp(receipt.xp)} earned</Text>
        </View>
      </LinearGradient>

      {promotion && (promotion.tierPromoted || promotion.stagePromoted) && (
        <View
          style={[
            ui.card,
            {
              borderColor: promotion.current.tier.color,
              backgroundColor: withAlpha(promotion.current.tier.color, 0.12),
            },
          ]}
        >
          <View style={styles.promoRow}>
            <Ionicons name="trophy" size={22} color={promotion.current.tier.color} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[ui.h2, { color: promotion.current.tier.color }]}>
                {promotion.tierPromoted ? 'Tier promoted!' : 'Stage promoted!'}
              </Text>
              <Text style={ui.body}>
                {promotion.current.tier.name} {promotion.current.stage.roman} ·{' '}
                {promotion.current.stage.name}
              </Text>
            </View>
          </View>
        </View>
      )}

      {prSet.size > 0 && (
        <View style={[ui.card, styles.prBanner]}>
          <View style={styles.promoRow}>
            <Ionicons name="star" size={20} color={colors.gold} />
            <Text style={styles.prTitle}>
              {prSet.size} new personal {prSet.size === 1 ? 'record' : 'records'}!
            </Text>
          </View>
        </View>
      )}

      <SummaryCard data={receipt} />

      {receipt.exercises.map((e) => {
        const def = EXERCISE_BY_ID[e.exerciseId];
        if (!def) return null;
        const doneSets = e.sets.filter((x) => x.done);
        if (!doneSets.length) return null;
        const isPr = prSet.has(e.exerciseId);

        return (
          <View key={e.exerciseId} style={[ui.card, isPr && styles.prCard]}>
            <View style={ui.row}>
              <Text style={ui.h2}>{def.name}</Text>
              {isPr && (
                <View style={styles.prChip}>
                  <Ionicons name="star" size={11} color={colors.black} />
                  <Text style={styles.prChipText}>PR</Text>
                </View>
              )}
            </View>
            {doneSets.map((x, i) => (
              <View key={i} style={styles.setRow}>
                <Text style={ui.muted}>Set {i + 1}</Text>
                <Text style={styles.setValue}>
                  {def.isBodyweight && x.weightKg === 0
                    ? 'BW'
                    : formatWeight(x.weightKg, unit)}{' '}
                  × {x.reps}
                  {def.type === 'time' ? ' s' : ' reps'}
                </Text>
              </View>
            ))}
          </View>
        );
      })}

      <Pressable style={ui.button} onPress={() => navigation.goBack()}>
        <Text style={ui.buttonText}>Done</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md, paddingBottom: 40 },
  hero: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.xs,
  },
  checkCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.volt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 6,
  },
  xpText: { color: colors.volt, fontSize: 13, fontWeight: '800' },
  promoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  prBanner: { borderColor: colors.gold, backgroundColor: 'rgba(255, 209, 102, 0.12)' },
  prTitle: { color: colors.gold, fontSize: 15, fontWeight: '800' },
  prCard: { borderColor: colors.gold },
  prChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.gold,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  prChipText: { color: colors.black, fontSize: 10, fontWeight: '800' },
  setRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  setValue: { color: colors.text, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
