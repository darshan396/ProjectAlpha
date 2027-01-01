
import React, { useEffect, useMemo, useState } from 'react';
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
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import { withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { WorkoutTemplate } from '../types';

export interface ExerciseTarget {
  sets: number;
  reps: number;
}

export type ExercisePlanMap = Record<string, ExerciseTarget>;

interface DraftExercise {
  exerciseId: string;
  sets: number;
  reps: number;
}

type PickerMode =
  | { type: 'add' }
  | { type: 'swap'; index: number }
  | null;

const getExerciseDef = (id: string) =>
  EXERCISE_BY_ID[id] as
    | { name?: string; type?: string }
    | undefined;

const defaultRepsFor = (id: string) =>
  getExerciseDef(id)?.type === 'time' ? 30 : 10;

interface SavePayload {
  template: WorkoutTemplate;
  isCustom: boolean;
  name: string;
  focus: string;
  exerciseIds: string[];
  plan: ExercisePlanMap;
}

interface Props {
  visible: boolean;
  template: WorkoutTemplate | null;
  isCustom: boolean;
  initialPlan?: ExercisePlanMap;
  onClose: () => void;
  onSave: (payload: SavePayload) => Promise<void>;
}

export default function WorkoutTemplateEditModal({
  visible,
  template,
  isCustom,
  initialPlan,
  onClose,
  onSave,
}: Props) {
  const [name, setName] = useState('');
  const [focus, setFocus] = useState('');
  const [items, setItems] = useState<DraftExercise[]>([]);
  const [pickerMode, setPickerMode] = useState<PickerMode>(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible || !template) return;

    setName(template.name);
    setFocus(template.focus ?? '');

    setItems(
      template.exerciseIds.map((id) => ({
        exerciseId: id,
        sets: Math.max(1, initialPlan?.[id]?.sets ?? 3),
        reps: Math.max(
          1,
          initialPlan?.[id]?.reps ?? defaultRepsFor(id),
        ),
      })),
    );

    setPickerMode(null);
    setSearch('');
    setError(null);
  }, [visible, template, initialPlan]);

  const allCatalog = useMemo(
    () =>
      Object.entries(EXERCISE_BY_ID)
        .map(([id, def]) => ({
          id,
          name: (def as { name?: string })?.name ?? id,
          type: (def as { type?: string })?.type,
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return allCatalog;

    return allCatalog.filter((entry) =>
      entry.name.toLowerCase().includes(q),
    );
  }, [allCatalog, search]);

  const usedIds = useMemo(
    () => new Set(items.map((item) => item.exerciseId)),
    [items],
  );

  const updateItem = (
    index: number,
    patch: Partial<DraftExercise>,
  ) => {
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    );
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSelectExercise = (selectedId: string) => {
    if (!pickerMode) return;

    if (pickerMode.type === 'add') {
      if (!usedIds.has(selectedId)) {
        setItems((prev) => [
          ...prev,
          {
            exerciseId: selectedId,
            sets: 3,
            reps: defaultRepsFor(selectedId),
          },
        ]);
      }
    } else {
      const targetIndex = pickerMode.index;

      const takenElsewhere = items.some(
        (item, i) =>
          i !== targetIndex && item.exerciseId === selectedId,
      );

      if (!takenElsewhere) {
        updateItem(targetIndex, { exerciseId: selectedId });
      }
    }

    setPickerMode(null);
    setSearch('');
  };

  const canSave = Boolean(
    template &&
      name.trim().length > 0 &&
      items.length > 0 &&
      items.every((item) => item.sets > 0 && item.reps > 0),
  );

  const handleSave = async () => {
    if (!template || !canSave || saving) return;

    const plan: ExercisePlanMap = {};

    const exerciseIds = items.map((item) => {
      plan[item.exerciseId] = {
        sets: Math.max(1, item.sets),
        reps: Math.max(
          1,
          item.reps || defaultRepsFor(item.exerciseId),
        ),
      };

      return item.exerciseId;
    });

    setSaving(true);
    setError(null);

    try {
      await onSave({
        template,
        isCustom,
        name: name.trim(),
        focus: focus.trim(),
        exerciseIds,
        plan,
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save workout.',
      );
    } finally {
      setSaving(false);
    }
  };

  const closePicker = () => {
    setPickerMode(null);
    setSearch('');
  };

  return (
    <Modal
      visible={visible && Boolean(template)}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (saving) return;

        if (pickerMode) {
          closePicker();
        } else {
          onClose();
        }
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          style={styles.backdrop}
          disabled={saving}
          onPress={onClose}
        >
          <Pressable
            style={styles.sheet}
            onPress={(e) => e.stopPropagation()}
          >
            {pickerMode ? (
              <>
                <View style={ui.row}>
                  <View style={styles.pickerHeaderLeft}>
                    <Pressable
                      onPress={closePicker}
                      hitSlop={8}
                    >
                      <Ionicons
                        name="chevron-back"
                        size={22}
                        color={colors.text}
                      />
                    </Pressable>

                    <Text style={ui.h2}>
                      {pickerMode.type === 'add'
                        ? 'Add exercise'
                        : 'Change exercise'}
                    </Text>
                  </View>

                  <Pressable
                    onPress={onClose}
                    hitSlop={8}
                    disabled={saving}
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color={colors.text}
                    />
                  </Pressable>
                </View>

                <TextInput
                  style={ui.input}
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search exercises..."
                  placeholderTextColor={colors.textMuted}
                  autoFocus
                />

                <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                >
                  {filteredCatalog.map((entry) => {
                    const isCurrent =
                      pickerMode.type === 'swap' &&
                      items[pickerMode.index]?.exerciseId === entry.id;

                    const disabled =
                      pickerMode.type === 'add'
                        ? usedIds.has(entry.id)
                        : items.some(
                            (item, i) =>
                              i !== pickerMode.index &&
                              item.exerciseId === entry.id,
                          );

                    return (
                      <Pressable
                        key={entry.id}
                        style={[
                          styles.catalogRow,
                          isCurrent && styles.catalogRowActive,
                          disabled && styles.catalogRowDisabled,
                        ]}
                        disabled={disabled}
                        onPress={() =>
                          handleSelectExercise(entry.id)
                        }
                      >
                        <Text
                          style={[
                            styles.catalogName,
                            disabled && {
                              color: colors.textMuted,
                            },
                          ]}
                        >
                          {entry.name}
                        </Text>

                        {isCurrent ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={18}
                            color={colors.volt}
                          />
                        ) : disabled ? (
                          <Text style={ui.muted}>Added</Text>
                        ) : (
                          <Ionicons
                            name={
                              pickerMode.type === 'add'
                                ? 'add-circle-outline'
                                : 'swap-horizontal-outline'
                            }
                            size={18}
                            color={colors.volt}
                          />
                        )}
                      </Pressable>
                    );
                  })}

                  {filteredCatalog.length === 0 && (
                    <Text
                      style={[
                        ui.muted,
                        {
                          textAlign: 'center',
                          paddingVertical: 16,
                        },
                      ]}
                    >
                      No matching exercises.
                    </Text>
                  )}
                </ScrollView>
              </>
            ) : (
              <>
                <View style={ui.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={ui.h2}>Edit workout</Text>
                    <Text style={ui.muted}>
                      {isCustom
                        ? 'Custom workout'
                        : 'Predefined workout'}{' '}
                      · Edit exercises, sets & reps
                    </Text>
                  </View>

                  <Pressable
                    onPress={onClose}
                    hitSlop={8}
                    disabled={saving}
                  >
                    <Ionicons
                      name="close"
                      size={22}
                      color={colors.text}
                    />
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

                  <View style={[ui.row, { marginTop: 4 }]}>
                    <Text style={ui.label}>
                      Exercises ({items.length})
                    </Text>

                    <Pressable
                      style={styles.addBtn}
                      onPress={() => {
                        setSearch('');
                        setPickerMode({ type: 'add' });
                      }}
                    >
                      <Ionicons
                        name="add"
                        size={16}
                        color={colors.volt}
                      />
                      <Text style={styles.addBtnText}>
                        Add exercise
                      </Text>
                    </Pressable>
                  </View>

                  {items.length === 0 && (
                    <Text style={ui.muted}>
                      Add at least one exercise to save this workout.
                    </Text>
                  )}

                  {items.map((item, idx) => {
                    const def = getExerciseDef(item.exerciseId);
                    const isTime = def?.type === 'time';

                    return (
                      <View
                        key={`${item.exerciseId}-${idx}`}
                        style={styles.exCard}
                      >
                        <View style={styles.exTop}>
                          <Text style={styles.exIndex}>
                            {idx + 1}
                          </Text>

                          <Pressable
                            style={styles.exNameBtn}
                            onPress={() => {
                              setSearch('');
                              setPickerMode({
                                type: 'swap',
                                index: idx,
                              });
                            }}
                          >
                            <Text
                              style={styles.exName}
                              numberOfLines={1}
                            >
                              {def?.name ?? item.exerciseId}
                            </Text>

                            <Ionicons
                              name="swap-horizontal-outline"
                              size={15}
                              color={colors.textSecondary}
                            />
                          </Pressable>

                          <Pressable
                            style={styles.deleteBtn}
                            onPress={() => removeItem(idx)}
                            hitSlop={6}
                            accessibilityLabel={`Delete ${
                              def?.name ?? 'exercise'
                            }`}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={16}
                              color={colors.danger}
                            />
                          </Pressable>
                        </View>

                        <View style={styles.controlsRow}>
                          <View style={styles.controlCol}>
                            <Text style={ui.label}>Sets</Text>

                            <View style={styles.stepper}>
                              <Pressable
                                style={styles.stepBtn}
                                onPress={() =>
                                  updateItem(idx, {
                                    sets: Math.max(
                                      1,
                                      item.sets - 1,
                                    ),
                                  })
                                }
                              >
                                <Ionicons
                                  name="remove"
                                  size={16}
                                  color={colors.text}
                                />
                              </Pressable>

                              <TextInput
                                style={styles.stepInput}
                                keyboardType="number-pad"
                                value={
                                  item.sets === 0
                                    ? ''
                                    : String(item.sets)
                                }
                                onChangeText={(val) =>
                                  updateItem(idx, {
                                    sets:
                                      parseInt(
                                        val.replace(/[^0-9]/g, ''),
                                        10,
                                      ) || 0,
                                  })
                                }
                              />

                              <Pressable
                                style={styles.stepBtn}
                                onPress={() =>
                                  updateItem(idx, {
                                    sets: item.sets + 1,
                                  })
                                }
                              >
                                <Ionicons
                                  name="add"
                                  size={16}
                                  color={colors.text}
                                />
                              </Pressable>
                            </View>
                          </View>

                          <View style={styles.controlCol}>
                            <Text style={ui.label}>
                              {isTime ? 'Sec' : 'Reps'}
                            </Text>

                            <View style={styles.stepper}>
                              <Pressable
                                style={styles.stepBtn}
                                onPress={() =>
                                  updateItem(idx, {
                                    reps: Math.max(
                                      1,
                                      item.reps - (isTime ? 5 : 1),
                                    ),
                                  })
                                }
                              >
                                <Ionicons
                                  name="remove"
                                  size={16}
                                  color={colors.text}
                                />
                              </Pressable>

                              <TextInput
                                style={styles.stepInput}
                                keyboardType="number-pad"
                                value={
                                  item.reps === 0
                                    ? ''
                                    : String(item.reps)
                                }
                                onChangeText={(val) =>
                                  updateItem(idx, {
                                    reps:
                                      parseInt(
                                        val.replace(/[^0-9]/g, ''),
                                        10,
                                      ) || 0,
                                  })
                                }
                              />

                              <Pressable
                                style={styles.stepBtn}
                                onPress={() =>
                                  updateItem(idx, {
                                    reps:
                                      item.reps + (isTime ? 5 : 1),
                                  })
                                }
                              >
                                <Ionicons
                                  name="add"
                                  size={16}
                                  color={colors.text}
                                />
                              </Pressable>
                            </View>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>

                {error && (
                  <Text style={styles.errorText}>
                    {error}
                  </Text>
                )}

                <View style={styles.footer}>
                  <Pressable
                    style={[
                      ui.buttonSecondary,
                      { flex: 1 },
                    ]}
                    onPress={onClose}
                    disabled={saving}
                  >
                    <Text style={ui.buttonSecondaryText}>
                      Cancel
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      ui.button,
                      { flex: 1 },
                      (!canSave || saving) && {
                        opacity: 0.45,
                      },
                    ]}
                    disabled={!canSave || saving}
                    onPress={handleSave}
                  >
                    <Text style={ui.buttonText}>
                      {saving ? 'Saving...' : 'Save changes'}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.overlay,
  },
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
  pickerHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  field: {
    gap: 4,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addBtnText: {
    color: colors.volt,
    fontSize: 12,
    fontWeight: '700',
  },
  exCard: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  exTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  exIndex: {
    width: 18,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  exNameBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 9,
  },
  exName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: withAlpha(colors.danger, 0.12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  controlCol: {
    flex: 1,
    gap: 4,
  },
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
    width: 34,
    height: 36,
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
  catalogRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  catalogRowActive: {
    borderColor: colors.voltBorder,
    backgroundColor: colors.voltDim,
  },
  catalogRowDisabled: {
    opacity: 0.55,
  },
  catalogName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
  },
});
