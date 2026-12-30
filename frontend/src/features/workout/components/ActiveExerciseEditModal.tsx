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
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import { withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

const LB_PER_KG = 2.2046226218;

export interface EditableSetShape {
  weightKg: number;
  reps: number;
  done: boolean;
}

interface DraftSetRow {
  weightText: string;
  repsText: string;
  done: boolean;
  original: EditableSetShape;
}

const toDisplayWeight = (kg: number, unit: 'kg' | 'lb') => {
  if (!kg) return '';
  const val = unit === 'lb' ? kg * LB_PER_KG : kg;
  return String(Math.round(val * 10) / 10);
};

const toWeightKg = (text: string, unit: 'kg' | 'lb') => {
  const num = parseFloat(text);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return unit === 'lb'
    ? Math.round((num / LB_PER_KG) * 100) / 100
    : Math.round(num * 100) / 100;
};

export default function ActiveExerciseEditModal<T extends EditableSetShape>({
  visible,
  exerciseId,
  sets,
  unit,
  onClose,
  onSave,
}: {
  visible: boolean;
  exerciseId: string | null;
  sets: T[];
  unit: 'kg' | 'lb';
  onClose: () => void;
  onSave: (exerciseId: string, nextSets: T[]) => void;
}) {
  const [rows, setRows] = useState<DraftSetRow[]>([]);

  useEffect(() => {
    if (!visible || !exerciseId) return;
    setRows(
      sets.map((s) => ({
        weightText: toDisplayWeight(s.weightKg, unit),
        repsText: s.reps > 0 ? String(s.reps) : '',
        done: Boolean(s.done),
        original: s,
      })),
    );
  }, [visible, exerciseId, sets, unit]);

  const def = exerciseId
    ? (EXERCISE_BY_ID[exerciseId] as { name?: string; type?: string } | undefined)
    : undefined;
  const isTime = def?.type === 'time';

  const updateRow = (index: number, patch: Partial<DraftSetRow>) => {
    setRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, ...patch } : row)),
    );
  };

  const addSet = () => {
    setRows((prev) => {
      const last = prev[prev.length - 1];
      const baseOriginal: EditableSetShape = last
        ? { ...last.original }
        : { weightKg: 0, reps: isTime ? 30 : 10, done: false };
      if (
        'id' in baseOriginal &&
        typeof (baseOriginal as { id?: unknown }).id === 'string'
      ) {
        (baseOriginal as { id: string }).id = `${Date.now()}-${prev.length}-${Math.random()
          .toString(36)
          .slice(2, 6)}`;
      }
      return [
        ...prev,
        {
          weightText: last?.weightText ?? '',
          repsText: last?.repsText ?? (isTime ? '30' : '10'),
          done: false,
          original: baseOriginal,
        },
      ];
    });
  };

  const deleteSet = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!exerciseId) return;
    const nextSets = rows.map((row) => ({
      ...row.original,
      weightKg: toWeightKg(row.weightText, unit),
      reps: Math.max(0, parseInt(row.repsText, 10) || 0),
      done: row.done,
    })) as T[];
    onSave(exerciseId, nextSets);
    onClose();
  };

  return (
    <Modal
      visible={visible && Boolean(exerciseId)}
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
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={ui.h2} numberOfLines={1}>
                  {def?.name ?? 'Edit sets'}
                </Text>
                <Text style={ui.muted}>
                  Adjust sets, {unit}, and {isTime ? 'seconds' : 'reps'}
                </Text>
              </View>
              <Pressable onPress={onClose} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.colHeaders}>
              <Text style={[ui.label, { width: 32, textAlign: 'center' }]}>
                Set
              </Text>
              <Text style={[ui.label, { flex: 1, textAlign: 'center' }]}>
                {unit}
              </Text>
              <Text style={[ui.label, { flex: 1, textAlign: 'center' }]}>
                {isTime ? 'Sec' : 'Reps'}
              </Text>
              <View style={{ width: 70 }} />
            </View>

            <ScrollView
              style={styles.scroll}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              {rows.map((row, idx) => (
                <View key={idx} style={styles.setRow}>
                  <Text style={styles.setNum}>{idx + 1}</Text>
                  <TextInput
                    style={[ui.input, styles.numInput]}
                    keyboardType="decimal-pad"
                    placeholder="0"
                    placeholderTextColor={colors.textMuted}
                    value={row.weightText}
                    onChangeText={(val) => updateRow(idx, { weightText: val })}
                  />
                  <TextInput
                    style={[ui.input, styles.numInput]}
                    keyboardType="number-pad"
                    placeholder={isTime ? '30' : '10'}
                    placeholderTextColor={colors.textMuted}
                    value={row.repsText}
                    onChangeText={(val) => updateRow(idx, { repsText: val })}
                  />
                  <Pressable
                    style={[styles.checkBtn, row.done && styles.checkBtnDone]}
                    onPress={() => updateRow(idx, { done: !row.done })}
                    accessibilityLabel={row.done ? 'Mark undone' : 'Mark done'}
                  >
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={row.done ? colors.black : colors.textSecondary}
                    />
                  </Pressable>
                  <Pressable
                    style={styles.delBtn}
                    onPress={() => deleteSet(idx)}
                    hitSlop={6}
                    accessibilityLabel={`Delete set ${idx + 1}`}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={15}
                      color={colors.danger}
                    />
                  </Pressable>
                </View>
              ))}

              <Pressable style={styles.addSetBtn} onPress={addSet}>
                <Ionicons
                  name="add-circle-outline"
                  size={16}
                  color={colors.volt}
                />
                <Text style={styles.addSetText}>Add set</Text>
              </Pressable>
            </ScrollView>

            <View style={styles.footer}>
              <Pressable
                style={[ui.buttonSecondary, { flex: 1 }]}
                onPress={onClose}
              >
                <Text style={ui.buttonSecondaryText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[
                  ui.button,
                  { flex: 1 },
                  rows.length === 0 && { opacity: 0.45 },
                ]}
                disabled={rows.length === 0}
                onPress={handleSave}
              >
                <Text style={ui.buttonText}>Save sets</Text>
              </Pressable>
            </View>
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
    maxHeight: '82%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingBottom: 32,
    gap: spacing.sm,
  },
  colHeaders: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  scroll: { flexGrow: 0 },
  scrollContent: { gap: spacing.sm, paddingVertical: 4 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  setNum: {
    width: 32,
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  numInput: { flex: 1, textAlign: 'center', paddingVertical: 8 },
  checkBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: { backgroundColor: colors.volt, borderColor: colors.volt },
  delBtn: {
    width: 30,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: withAlpha(colors.danger, 0.12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingTop: 4,
  },
  addSetText: { color: colors.volt, fontSize: 13, fontWeight: '700' },
  footer: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
});