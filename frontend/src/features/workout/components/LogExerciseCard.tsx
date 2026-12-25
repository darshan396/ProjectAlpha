import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EXERCISE_BY_ID, formatRestDuration } from '../../../constants/exercises';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import { useWorkout } from '../store';
import type { LoggedExercise } from '../types';
import SetChips from './SetChips';

export default function LogExerciseCard({
  entry,
  onStartRest,
}: {
  entry: LoggedExercise;
  onStartRest?: (label: string, seconds: number) => void;
}) {
  const { updateSet, addSet, removeSet, remove } = useWorkout();
  const ex = EXERCISE_BY_ID[entry.exerciseId];
  if (!ex) return null;

  const doneCount = entry.sets.filter((x) => x.done).length;
  const allDone = doneCount === entry.sets.length && entry.sets.length > 0;

  return (
    <View style={[ui.card, allDone && styles.cardDone]}>
      <View style={ui.row}>
        <View style={styles.titleBlock}>
          <Text style={ui.h2}>{ex.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>
              {ex.muscleGroup} · {ex.equipment} · Target {ex.repRange}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <View style={[styles.progressPill, allDone && styles.progressPillDone]}>
            <Text style={[styles.progressText, allDone && styles.progressTextDone]}>
              {doneCount}/{entry.sets.length}
            </Text>
          </View>
          <Pressable
            style={styles.removeBtn}
            onPress={() => remove(ex.id)}
            hitSlop={8}
            accessibilityLabel={`Remove ${ex.name}`}
          >
            <Ionicons name="trash-outline" size={17} color={colors.danger} />
          </Pressable>
        </View>
      </View>

      <Pressable
        style={styles.restRow}
        onPress={() => onStartRest?.(ex.name, ex.restSeconds)}
      >
        <Ionicons name="timer-outline" size={14} color={colors.cyan} />
        <Text style={styles.restText}>
          Rest {formatRestDuration(ex.restSeconds)} · Tap to start timer
        </Text>
      </Pressable>

      <SetChips
        sets={entry.sets}
        timed={ex.type === 'time'}
        bodyweight={ex.isBodyweight}
        perSide={Boolean(ex.perSide)}
        onChange={(i, p) => updateSet(ex.id, i, p)}
        onRemove={(i) => removeSet(ex.id, i)}
        onSetComplete={() => onStartRest?.(ex.name, ex.restSeconds)}
      />

      <Pressable style={styles.addSetBtn} onPress={() => addSet(ex.id)}>
        <Ionicons name="add" size={16} color={colors.volt} />
        <Text style={styles.addSetText}>Add set</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cardDone: { borderColor: colors.voltBorder },
  titleBlock: { flex: 1, gap: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: colors.textSecondary, fontSize: 12 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  progressPill: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  progressPillDone: { backgroundColor: colors.voltDim, borderColor: colors.voltBorder },
  progressText: { color: colors.textSecondary, fontSize: 11, fontWeight: '800' },
  progressTextDone: { color: colors.volt },
  removeBtn: { padding: 4 },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: colors.cyanDim,
    borderRadius: radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  restText: { color: colors.cyan, fontSize: 11, fontWeight: '700' },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    marginTop: 2,
  },
  addSetText: { color: colors.volt, fontSize: 13, fontWeight: '700' },
});
