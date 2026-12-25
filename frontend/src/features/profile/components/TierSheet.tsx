import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  TIERS,
  formatXp,
  getTierProgress,
  withAlpha,
} from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

export default function TierSheet({
  visible,
  xp,
  onClose,
}: {
  visible: boolean;
  xp: number;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const current = getTierProgress(xp);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          ui.screen,
          { paddingTop: Math.max(20, insets.top + 12), paddingBottom: Math.max(12, insets.bottom) },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={ui.title}>Tier Roadmap</Text>
            <Text style={ui.body}>Current: {formatXp(xp)}</Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {TIERS.map((tier) => {
            const isCurrent = tier.id === current.tier.id;
            const isUnlocked = xp >= tier.minXp;

            return (
              <View
                key={tier.id}
                style={[
                  ui.card,
                  isCurrent && {
                    borderColor: tier.color,
                    backgroundColor: withAlpha(tier.color, 0.1),
                  },
                  !isUnlocked && styles.locked,
                ]}
              >
                <View style={ui.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={ui.label}>
                      Level {tier.level} · {tier.finish}
                    </Text>
                    <Text style={[ui.h2, { color: tier.color }]}>
                      {tier.name} — {tier.title}
                    </Text>
                  </View>
                  {isCurrent ? (
                    <View style={[styles.badge, { backgroundColor: tier.color }]}>
                      <Text style={styles.badgeText}>CURRENT</Text>
                    </View>
                  ) : !isUnlocked ? (
                    <Ionicons name="lock-closed" size={16} color={colors.textMuted} />
                  ) : (
                    <Ionicons name="checkmark-circle" size={18} color={tier.color} />
                  )}
                </View>

                <Text style={ui.body}>{tier.tagline}</Text>

                <View style={styles.stages}>
                  {tier.stages.map((stage) => {
                    const reached = xp >= stage.minXp;
                    return (
                      <View
                        key={stage.roman}
                        style={[
                          styles.stageRow,
                          reached && { backgroundColor: withAlpha(tier.color, 0.12) },
                        ]}
                      >
                        <Text style={[styles.stageName, reached && { color: colors.text }]}>
                          {stage.roman} · {stage.name}
                        </Text>
                        <Text style={[styles.stageXp, reached && { color: tier.color }]}>
                          {formatXp(stage.minXp)}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
  locked: { opacity: 0.72 },
  badge: { borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: colors.black, fontSize: 10, fontWeight: '800' },
  stages: { gap: 4, marginTop: 2 },
  stageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceAlt,
  },
  stageName: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  stageXp: { color: colors.textMuted, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
