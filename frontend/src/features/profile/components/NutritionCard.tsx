import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import { NUTRITION_GOALS, type Nutrition } from '../store';

const MACROS: ReadonlyArray<{
  key: 'protein' | 'carbs' | 'fat';
  label: string;
  color: string;
}> = [
  { key: 'protein', label: 'Protein', color: colors.volt },
  { key: 'carbs', label: 'Carbs', color: colors.cyan },
  { key: 'fat', label: 'Fat', color: colors.warning },
];

export default function NutritionCard({
  n,
  onAddMeal,
  onReset,
}: {
  n: Nutrition;
  onAddMeal: (entry: Partial<Nutrition>) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');

  const calPct = Math.min(100, Math.round((n.calories / NUTRITION_GOALS.calories) * 100));

  const submit = () => {
    const entry: Partial<Nutrition> = {
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    };
    if (!entry.calories && !entry.protein && !entry.carbs && !entry.fat) return;
    onAddMeal(entry);
    setCalories('');
    setProtein('');
    setCarbs('');
    setFat('');
    setOpen(false);
  };

  return (
    <View style={ui.card}>
      <View style={ui.row}>
        <View>
          <Text style={ui.h2}>Nutrition today</Text>
          <Text style={styles.kcal}>
            {n.calories.toLocaleString('en-US')}
            <Text style={ui.body}> / {NUTRITION_GOALS.calories.toLocaleString('en-US')} kcal</Text>
          </Text>
        </View>
        <View style={styles.actions}>
          <Pressable style={styles.addBtn} onPress={() => setOpen(true)}>
            <Ionicons name="add" size={16} color={colors.black} />
            <Text style={styles.addBtnText}>Log</Text>
          </Pressable>
          <Pressable style={styles.resetBtn} onPress={onReset} accessibilityLabel="Reset nutrition">
            <Ionicons name="refresh" size={15} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${calPct}%`, backgroundColor: colors.success }]} />
      </View>

      <View style={styles.macroGrid}>
        {MACROS.map(({ key, label, color }) => {
          const pct = Math.min(100, Math.round((n[key] / NUTRITION_GOALS[key]) * 100));
          return (
            <View key={key} style={styles.macroCol}>
              <Text style={ui.label}>{label}</Text>
              <Text style={[styles.macroVal, { color }]}>
                {n[key]}
                <Text style={ui.muted}>/{NUTRITION_GOALS[key]}g</Text>
              </Text>
              <View style={styles.macroTrack}>
                <View style={[styles.macroFill, { width: `${pct}%`, backgroundColor: color }]} />
              </View>
            </View>
          );
        })}
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
            <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={ui.row}>
              <Text style={ui.h2}>Log meal</Text>
              <Pressable onPress={() => setOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputCol}>
                <Text style={ui.label}>Calories</Text>
                <TextInput
                  style={ui.input}
                  keyboardType="number-pad"
                  placeholder="450"
                  placeholderTextColor={colors.textMuted}
                  value={calories}
                  onChangeText={setCalories}
                />
              </View>
              <View style={styles.inputCol}>
                <Text style={ui.label}>Protein (g)</Text>
                <TextInput
                  style={ui.input}
                  keyboardType="number-pad"
                  placeholder="35"
                  placeholderTextColor={colors.textMuted}
                  value={protein}
                  onChangeText={setProtein}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={styles.inputCol}>
                <Text style={ui.label}>Carbs (g)</Text>
                <TextInput
                  style={ui.input}
                  keyboardType="number-pad"
                  placeholder="40"
                  placeholderTextColor={colors.textMuted}
                  value={carbs}
                  onChangeText={setCarbs}
                />
              </View>
              <View style={styles.inputCol}>
                <Text style={ui.label}>Fat (g)</Text>
                <TextInput
                  style={ui.input}
                  keyboardType="number-pad"
                  placeholder="12"
                  placeholderTextColor={colors.textMuted}
                  value={fat}
                  onChangeText={setFat}
                />
              </View>
            </View>

            <Pressable style={ui.button} onPress={submit}>
              <Text style={ui.buttonText}>Add to today</Text>
            </Pressable>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  kcal: { color: colors.text, fontSize: 20, fontWeight: '800', fontVariant: ['tabular-nums'] },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.volt,
    borderRadius: radius.pill,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  addBtnText: { color: colors.black, fontSize: 12, fontWeight: '800' },
  resetBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: { height: 7, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  fill: { height: 7, borderRadius: 4 },
  macroGrid: { flexDirection: 'row', gap: spacing.sm, marginTop: 2 },
  macroCol: { flex: 1, gap: 4 },
  macroVal: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  macroTrack: { height: 5, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  macroFill: { height: 5, borderRadius: 3 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingBottom: 36,
    gap: spacing.md,
  },
  inputRow: { flexDirection: 'row', gap: spacing.sm },
  inputCol: { flex: 1, gap: 4 },
});
