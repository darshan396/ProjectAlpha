import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EQUIPMENT_OPTIONS,
  MUSCLE_GROUPS,
  searchExercises,
  type Equipment,
  type MuscleGroup,
} from '../../../constants/exercises';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import ExerciseCard from './ExerciseCard';

export default function ExercisePicker({
  visible,
  selectedIds = [],
  onClose,
  onPick,
}: {
  visible: boolean;
  selectedIds?: readonly string[];
  onClose: () => void;
  onPick: (id: string) => void;
}) {
  const insets = useSafeAreaInsets();
  const safeBottom = Platform.OS === 'android' ? Math.min(insets.bottom, 24) : insets.bottom;
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'All'>('All');
  const [equipment, setEquipment] = useState<Equipment | 'All'>('All');

  const results = useMemo(
    () => searchExercises(query, { muscleGroup: group, equipment }),
    [query, group, equipment],
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const clearFilters = () => {
    setQuery('');
    setGroup('All');
    setEquipment('All');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          ui.screen,
          styles.container,
          { paddingTop: Math.max(20, insets.top + 12), paddingBottom: Math.max(12, safeBottom) },
        ]}
      >
        <View style={styles.header}>
          <View style={ui.row}>
            <Text style={ui.title}>Add exercise</Text>
            <Pressable style={styles.closeBtn} onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search name, muscle, alias (e.g. rdl, ohp)"
              placeholderTextColor={colors.textMuted}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
            />
            {!!query && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            )}
          </View>

          <View style={styles.filterGroup}>
            <Text style={ui.label}>Muscle group</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {(['All', ...MUSCLE_GROUPS] as const).map((g) => (
                <Pressable
                  key={g}
                  style={[ui.chip, g === group && ui.chipOn]}
                  onPress={() => setGroup(g)}
                >
                  <Text style={[ui.body, g === group && styles.chipTextOn]}>{g}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterGroup}>
            <Text style={ui.label}>Equipment</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {(['All', ...EQUIPMENT_OPTIONS] as const).map((eq) => (
                <Pressable
                  key={eq}
                  style={[ui.chip, eq === equipment && ui.chipOn]}
                  onPress={() => setEquipment(eq)}
                >
                  <Text style={[ui.body, eq === equipment && styles.chipTextOn]}>{eq}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={ui.row}>
            <Text style={ui.muted}>
              {results.length} {results.length === 1 ? 'exercise' : 'exercises'}
            </Text>
            {(query || group !== 'All' || equipment !== 'All') && (
              <Pressable onPress={clearFilters}>
                <Text style={styles.clearText}>Reset filters</Text>
              </Pressable>
            )}
          </View>
        </View>

        <FlatList
          data={results}
          keyExtractor={(e) => e.id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="barbell-outline" size={36} color={colors.textMuted} />
              <Text style={ui.h2}>No matching exercises</Text>
              <Text style={ui.body}>Try a different search term or reset filters.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <ExerciseCard
              exercise={item}
              added={selectedSet.has(item.id)}
              onPress={() => {
                onPick(item.id);
                onClose();
              }}
            />
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, gap: spacing.sm, paddingBottom: spacing.sm },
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
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 12, fontSize: 15 },
  filterGroup: { gap: 6 },
  chipRow: { gap: spacing.sm, paddingRight: spacing.lg },
  chipTextOn: { color: colors.volt, fontWeight: '700' },
  clearText: { color: colors.volt, fontSize: 12, fontWeight: '700' },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
  empty: { alignItems: 'center', paddingVertical: 48, gap: spacing.sm },
});
