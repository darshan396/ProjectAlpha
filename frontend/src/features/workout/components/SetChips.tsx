import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { fromKg, toKg, type Unit } from '../../../utils/units';
import type { WorkoutSet } from '../types';

function SetRow({
  index,
  item,
  unit,
  timed,
  bodyweight,
  canDelete,
  onChange,
  onDelete,
  onComplete,
}: {
  index: number;
  item: WorkoutSet;
  unit: Unit;
  timed: boolean;
  bodyweight: boolean;
  canDelete: boolean;
  onChange: (patch: Partial<WorkoutSet>) => void;
  onDelete: () => void;
  onComplete: () => void;
}) {
  const [weightText, setWeightText] = useState(() =>
    item.weightKg > 0 ? String(fromKg(item.weightKg, unit)) : '',
  );
  const [repsText, setRepsText] = useState(() =>
    item.reps > 0 ? String(item.reps) : '',
  );

  useEffect(() => {
    if (weightText === '.') return;
    const parsed = Number(weightText);
    const matches =
      weightText.trim() === ''
        ? item.weightKg === 0
        : Number.isFinite(parsed) && Math.abs(toKg(parsed, unit) - item.weightKg) < 0.05;
    if (!matches) {
      setWeightText(item.weightKg > 0 ? String(fromKg(item.weightKg, unit)) : '');
    }
  }, [item.weightKg, unit, weightText]);

  useEffect(() => {
    const parsed = Number(repsText);
    const matches =
      repsText.trim() === ''
        ? item.reps === 0
        : Number.isFinite(parsed) && Math.round(parsed) === item.reps;
    if (!matches) {
      setRepsText(item.reps > 0 ? String(item.reps) : '');
    }
  }, [item.reps, repsText]);

  const handleWeight = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, '');
    setWeightText(cleaned);
    const parsed = Number(cleaned);
    onChange({ weightKg: Number.isFinite(parsed) && cleaned !== '' ? toKg(parsed, unit) : 0 });
  };

  const handleReps = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setRepsText(cleaned);
    const parsed = Number(cleaned);
    onChange({ reps: Number.isFinite(parsed) && cleaned !== '' ? Math.round(parsed) : 0 });
  };

  const toggleDone = () => {
    const nextDone = !item.done;
    onChange({ done: nextDone });
    if (nextDone) onComplete();
  };

  return (
    <View style={[styles.row, item.done && styles.rowDone]}>
      <View style={styles.setCol}>
        <View style={[styles.setBadge, item.done && styles.setBadgeDone]}>
          <Text style={[styles.setNum, item.done && styles.setNumDone]}>{index + 1}</Text>
        </View>
      </View>

      <TextInput
        style={[styles.input, item.done && styles.inputDone]}
        keyboardType="decimal-pad"
        value={weightText}
        placeholder={bodyweight ? 'BW' : '0'}
        placeholderTextColor={colors.textMuted}
        onChangeText={handleWeight}
        selectTextOnFocus
      />

      <TextInput
        style={[styles.input, item.done && styles.inputDone]}
        keyboardType="number-pad"
        value={repsText}
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        onChangeText={handleReps}
        selectTextOnFocus
      />

      <Pressable
        style={[styles.checkBtn, item.done && styles.checkBtnDone]}
        onPress={toggleDone}
        hitSlop={6}
        accessibilityLabel={`Mark set ${index + 1} ${item.done ? 'incomplete' : 'complete'}`}
      >
        <Ionicons
          name="checkmark"
          size={18}
          color={item.done ? colors.black : colors.textSecondary}
        />
      </Pressable>

      <Pressable
        style={[styles.deleteBtn, !canDelete && styles.deleteDisabled]}
        disabled={!canDelete}
        onPress={onDelete}
        hitSlop={6}
        accessibilityLabel={`Delete set ${index + 1}`}
      >
        <Ionicons
          name="close"
          size={16}
          color={canDelete ? colors.textMuted : 'transparent'}
        />
      </Pressable>
    </View>
  );
}

export default function SetChips({
  sets,
  timed,
  bodyweight = false,
  perSide = false,
  onChange,
  onRemove,
  onSetComplete,
}: {
  sets: WorkoutSet[];
  timed: boolean;
  bodyweight?: boolean;
  perSide?: boolean;
  onChange: (i: number, p: Partial<WorkoutSet>) => void;
  onRemove: (i: number) => void;
  onSetComplete?: () => void;
}) {
  const unit = usePreferences((s) => s.unit);

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={[styles.colHeader, styles.setCol]}>SET</Text>
        <Text style={[styles.colHeader, styles.flexCol]}>
          {bodyweight ? `+${unit.toUpperCase()}` : unit.toUpperCase()}
        </Text>
        <Text style={[styles.colHeader, styles.flexCol]}>
          {timed ? 'SEC' : perSide ? 'REPS/S' : 'REPS'}
        </Text>
        <View style={styles.checkSpacer} />
        <View style={styles.deleteSpacer} />
      </View>

      {sets.map((x, i) => (
        <SetRow
          key={i}
          index={i}
          item={x}
          unit={unit}
          timed={timed}
          bodyweight={bodyweight}
          canDelete={sets.length > 1}
          onChange={(p) => onChange(i, p)}
          onDelete={() => onRemove(i)}
          onComplete={() => onSetComplete?.()}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  colHeader: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  setCol: { width: 32, alignItems: 'center' },
  flexCol: { flex: 1 },
  checkSpacer: { width: 38 },
  deleteSpacer: { width: 22 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
    paddingVertical: 3,
    paddingHorizontal: 4,
  },
  rowDone: { backgroundColor: colors.voltDim },
  setBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setBadgeDone: { backgroundColor: colors.volt, borderColor: colors.volt },
  setNum: { color: colors.textSecondary, fontSize: 12, fontWeight: '800' },
  setNumDone: { color: colors.black },
  input: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    color: colors.text,
    borderRadius: radius.xs,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  inputDone: { borderColor: colors.voltBorder, backgroundColor: colors.surface },
  checkBtn: {
    width: 38,
    height: 36,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderBright,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBtnDone: { backgroundColor: colors.volt, borderColor: colors.volt },
  deleteBtn: { width: 22, height: 32, alignItems: 'center', justifyContent: 'center' },
  deleteDisabled: { opacity: 0 },
});
