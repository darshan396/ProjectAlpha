import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { WorkoutExercisePlan, WorkoutTemplate } from '../types';

const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function EditWorkoutModal({
  template,
  onClose,
  onSave,
}: {
  template: WorkoutTemplate | null;
  onClose: () => void;
  onSave: (updated: WorkoutTemplate) => void;
}) {
  const [name, setName] = useState('');
  const [focus, setFocus] = useState('');
  const [exercises, setExercises] = useState<WorkoutExercisePlan[]>([]);

  useEffect(() => {
    if (template) {
      setName(template.name);
      setFocus(template.focus);
      setExercises(template.exercises.map((ex) => ({ ...ex })));
    }
  }, [template]);

  const updateExercise = (id: string, patch: Partial<WorkoutExercisePlan>) => {
    setExercises((prev) =>
      prev.map((ex) => (ex.id === id ? { ...ex, ...patch } : ex)),
    );
  };

  const stepSets = (id: string, delta: number) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === id ? { ...ex, sets: Math.max(1, ex.sets + delta) } : ex,
      ),
    );
  };

  const addExercise = () => {
    setExercises((prev) => [
      ...prev,
      { id: makeId(), name: '', sets: 3, reps: '10' },
    ]);
  };

  const deleteExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const handleSave = () => {
    if (!template) return;
    const cleaned = exercises
      .map((ex) => ({
        ...ex,
        name: ex.name.trim(),
        sets: Math.max(1, ex.sets || 1),
        reps: ex.reps.trim() || '10',
      }))
      .filter((ex) => ex.name.length > 0);

    onSave({
      ...template,
      name: name.trim() || template.name,
      focus: focus.trim(),
      exercises: cleaned,
    });
    onClose();
  };

  return (
    <Modal
      visible={!!template}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={ui.row}>
              <Text style={ui.h2}>Edit workout</Text>
              <Pressable onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.field}>
                <Text style={ui.label}>Workout name</Text>
                <TextInput
                  style={ui.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="Push Day"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={styles.field}>
                <Text style={ui.label}>Focus</Text>
                <TextInput
                  style={ui.input}
                  value={focus}
                  onChangeText={setFocus}
                  placeholder="Chest · Shoulders · Triceps"
                  placeholderTextColor={colors.textMuted}
                />
              </View>

              <View style={ui.row}>
                <Text style={ui.label}>Exercises ({exercises.length})</Text>
                <Pressable style={styles.addBtn} onPress={addExercise}>
                  <Ionicons name="add" size={16} color={colors.volt} />
                  <Text style={styles.addBtnText}>Add exercise</Text>
                </Pressable>
              </View>

              {exercises.length === 0 && (
                <Text style={ui.muted}>
                  No exercises yet. Tap "Add exercise" above to build this workout.
                </Text>
              )}

              {exercises.map((ex, index) => (
                <View key={ex.id} style={styles.exCard}>
                  <View style={styles.exTop}>
                    <Text style={styles.exIndex}>{index + 1}</Text>
                    <TextInput
                      style={[ui.input, { flex: 1 }]}
                      value={ex.name}
                      onChangeText={(val) => updateExercise(ex.id, { name: val })}
                      placeholder="Exercise name"
                      placeholderTextColor={colors.textMuted}
                    />
                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => deleteExercise(ex.id)}
                      hitSlop={6}
                      accessibilityLabel={`Delete ${ex.name || 'exercise'}`}
                    >
                      <Ionicons name="trash-outline" size={17} color={colors.danger} />
                    </Pressable>
                  </View>

                  <View style={styles.exControls}>
                    <View style={styles.controlCol}>
                      <Text style={ui.label}>Sets</Text>
                      <View style={styles.stepper}>
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => stepSets(ex.id, -1)}
                        >
                          <Ionicons name="remove" size={16} color={colors.text} />
                        </Pressable>
                        <TextInput
                          style={styles.stepInput}
                          keyboardType="number-pad"
                          value={ex.sets === 0 ? '' : String(ex.sets)}
                          onChangeText={(val) =>
                            updateExercise(ex.id, {
                              sets: parseInt(val.replace(/[^0-9]/g, ''), 10) || 0,
                            })
                          }
                        />
                        <Pressable
                          style={styles.stepBtn}
                          onPress={() => stepSets(ex.id, 1)}
                        >
                          <Ionicons name="add" size={16} color={colors.text} />
                        </Pressable>
                      </View>
                    </View>

                    <View style={styles.controlCol}>
                      <Text style={ui.label}>Reps</Text>
                      <TextInput
                        style={ui.input}
                        value={ex.reps}
                        onChangeText={(val) => updateExercise(ex.id, { reps: val })}
                        placeholder="8-10"
                        placeholderTextColor={colors.textMuted}
                      />
                    </View>
                  </View>
                </View>
              ))}
            </ScrollView>

            <View style={styles.footer}>
              <Pressable style={[ui.buttonSecondary, { flex: 1 }]} onPress={onClose}>
                <Text style={ui.buttonSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable style={[ui.button, { flex: 1 }]} onPress={handleSave}>
                <Text style={ui.buttonText}>Save changes</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  sheet: {
    maxHeight: '88%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingBottom: 32,
    gap: spacing.md,
  },
  scroll: { flexGrow: 0 },
  scrollContent: { gap: spacing.sm, paddingBottom: spacing.sm },
  field: { gap: 4 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  addBtnText: { color: colors.volt, fontSize: 12, fontWeight: '700' },
  exCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  exTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  exIndex: {
    width: 20,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: withAlpha(colors.danger, 0.12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  exControls: { flexDirection: 'row', gap: spacing.sm },
  controlCol: { flex: 1, gap: 4 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  stepBtn: {
    width: 36,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInput: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  footer: { flexDirection: 'row', gap: spacing.sm },
});