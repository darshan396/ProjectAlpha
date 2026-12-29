import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { WorkoutTemplate } from '../types';

export default function PredefinedWorkoutsModal({
  visible,
  allTemplates,
  hiddenIds,
  onToggle,
  onRestoreAll,
  onClose,
}: {
  visible: boolean;
  allTemplates: readonly WorkoutTemplate[];
  hiddenIds: readonly string[];
  onToggle: (id: string, isHidden: boolean) => void;
  onRestoreAll: () => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const hiddenSet = new Set(hiddenIds);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          ui.screen,
          styles.container,
          {
            paddingTop: Math.max(18, insets.top + 10),
            paddingBottom: Math.max(14, insets.bottom + 8),
          },
        ]}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Predefined workouts</Text>
            <Text style={ui.body}>Choose which built-in splits appear on your Workout tab</Text>
          </View>
          <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
            <Ionicons name="close" size={22} color={colors.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {allTemplates.map((tpl) => {
            const isHidden = hiddenSet.has(tpl.id);
            const active = !isHidden;

            return (
              <Pressable
                key={tpl.id}
                style={[ui.card, active && styles.activeCard]}
                onPress={() => onToggle(tpl.id, isHidden)}
              >
                <View style={ui.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={ui.h2}>{tpl.name}</Text>
                    <Text style={ui.body}>{tpl.focus}</Text>
                    <Text style={ui.muted}>
                      {tpl.exerciseIds.length} exercises
                      {tpl.estMinutes ? ` · ~${tpl.estMinutes} min` : ''}
                    </Text>
                  </View>

                  <View style={[styles.togglePill, active ? styles.toggleOn : styles.toggleOff]}>
                    <Ionicons
                      name={active ? 'checkmark' : 'add'}
                      size={16}
                      color={active ? colors.black : colors.volt}
                    />
                    <Text style={[styles.toggleText, active && styles.toggleTextOn]}>
                      {active ? 'Added' : 'Add'}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.footer}>
          {hiddenIds.length > 0 && (
            <Pressable style={[ui.buttonSecondary, { flex: 1 }]} onPress={onRestoreAll}>
              <Ionicons name="refresh" size={16} color={colors.volt} />
              <Text style={ui.buttonSecondaryText}>Restore all</Text>
            </Pressable>
          )}
          <Pressable style={[ui.button, { flex: 1 }]} onPress={onClose}>
            <Text style={ui.buttonText}>Done</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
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
  list: { padding: spacing.lg, gap: spacing.sm },
  activeCard: { borderColor: colors.voltBorder, backgroundColor: colors.surfaceAlt },
  togglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  toggleOn: { backgroundColor: colors.volt, borderColor: colors.volt },
  toggleOff: { backgroundColor: colors.voltDim, borderColor: colors.voltBorder },
  toggleText: { color: colors.volt, fontSize: 12, fontWeight: '800' },
  toggleTextOn: { color: colors.black },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
});
