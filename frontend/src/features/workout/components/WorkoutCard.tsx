import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import type { WorkoutTemplate } from '../types';

export default function WorkoutCard({
  template,
  onEdit,
  onRequestStart,
}: {
  template: WorkoutTemplate;
  onEdit: (template: WorkoutTemplate) => void;
  onRequestStart: (template: WorkoutTemplate) => void;
}) {
  const totalSets = template.exercises.reduce((sum, ex) => sum + ex.sets, 0);

  return (
    <Pressable
      style={styles.card}
      onPress={() => onEdit(template)}
      accessibilityRole="button"
      accessibilityLabel={`Edit ${template.name}`}
    >
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {template.name}
          </Text>
          <Ionicons name="create-outline" size={14} color={colors.textMuted} />
        </View>

        <Text style={styles.focus} numberOfLines={1}>
          {template.focus}
        </Text>

        <Text style={styles.meta}>
          {template.exercises.length} exercises · {totalSets} sets · ~{template.estMinutes}m
        </Text>
      </View>

      <Pressable
        style={styles.startBtn}
        onPress={(e) => {
          e.stopPropagation();
          onRequestStart(template);
        }}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={`Start ${template.name}`}
      >
        <Ionicons name="play" size={14} color={colors.black} />
        <Text style={styles.startText}>Start</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  body: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { color: colors.text, fontSize: 15, fontWeight: '800', flexShrink: 1 },
  focus: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  meta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.volt,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  startText: { color: colors.black, fontSize: 13, fontWeight: '800' },
});