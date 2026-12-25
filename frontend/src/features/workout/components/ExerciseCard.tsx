import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  formatExerciseTarget,
  formatRestDuration,
  type Exercise,
} from '../../../constants/exercises';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

export default function ExerciseCard({
  exercise,
  added = false,
  onPress,
}: {
  exercise: Exercise;
  added?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[ui.card, added && styles.addedCard]} onPress={onPress}>
      <View style={ui.row}>
        <View style={styles.info}>
          <Text style={ui.h2}>{exercise.name}</Text>
          <View style={styles.metaRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{exercise.muscleGroup}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{exercise.equipment}</Text>
            </View>
            {exercise.isCompound && (
              <View style={[styles.badge, styles.compoundBadge]}>
                <Text style={styles.compoundText}>Compound</Text>
              </View>
            )}
          </View>
          <Text style={ui.body}>
            {exercise.defaultSets} sets × {formatExerciseTarget(exercise)} · Rest{' '}
            {formatRestDuration(exercise.restSeconds)}
          </Text>
        </View>

        <View style={[styles.actionIcon, added && styles.actionAdded]}>
          <Ionicons
            name={added ? 'checkmark' : 'add'}
            size={20}
            color={added ? colors.black : colors.volt}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  info: { flex: 1, gap: spacing.xs },
  addedCard: { borderColor: colors.voltBorder, backgroundColor: colors.surfaceAlt },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.xs,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: { color: colors.textSecondary, fontSize: 11, fontWeight: '600' },
  compoundBadge: { backgroundColor: colors.cyanDim },
  compoundText: { color: colors.cyan, fontSize: 11, fontWeight: '700' },
  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.voltDim,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionAdded: { backgroundColor: colors.volt, borderColor: colors.volt },
});
