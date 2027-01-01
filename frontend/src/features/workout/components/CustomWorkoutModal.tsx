import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EXERCISE_BY_ID,
  MUSCLE_GROUPS,
  searchExercises,
  type MuscleGroup,
} from '../../../constants/exercises';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { WorkoutTemplate } from '../types';
import ExerciseCard from './ExerciseCard';

export default function CustomWorkoutModal({
  visible,
  editingTemplate = null,
  initialName = '',
  initialExerciseIds = [],
  onClose,
  onSave,
}: {
  visible: boolean;
  editingTemplate?: WorkoutTemplate | null;
  initialName?: string;
  initialExerciseIds?: readonly string[];
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    focus: string;
    exerciseIds: string[];
    startNow: boolean;
  }) => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const safeTop = Math.max(16, Math.min(insets.top, 60) + 8);
  const safeBottom = Math.max(12, Math.min(insets.bottom, 24) + 4);

  const [name, setName] = useState('');
  const [focus, setFocus] = useState('');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'All'>('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [validationError, setValidationError] = useState('');
  const [saving, setSaving] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const wasVisible = useRef(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (visible && !wasVisible.current) {
      if (editingTemplate) {
        setName(editingTemplate.name);
        setFocus(editingTemplate.focus);
        setSelectedIds([...editingTemplate.exerciseIds]);
      } else {
        setName(initialName);
        setFocus('');
        setSelectedIds([...initialExerciseIds]);
      }
      setQuery('');
      setGroup('All');
      setValidationError('');
      setSaving(false);
      setKeyboardVisible(false);
    }
    wasVisible.current = visible;
  }, [visible, editingTemplate, initialName, initialExerciseIds]);

  const trimmedQuery = query.trim();

  const results = useMemo(() => {
    const filtered = searchExercises(trimmedQuery, {
      muscleGroup: trimmedQuery ? 'All' : group,
    });
    if (!trimmedQuery) return filtered;
    const q = trimmedQuery.toLowerCase();
    return [...filtered].sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts || a.name.localeCompare(b.name);
    });
  }, [trimmedQuery, group]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleExercise = (id: string) => {
    setValidationError('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSave = async (startNow: boolean) => {
    if (saving) return;
    Keyboard.dismiss();
    const cleanName = name.trim();
    if (!cleanName) {
      setValidationError('Enter a workout name to save.');
      return;
    }
    if (selectedIds.length === 0) {
      setValidationError('Select at least 1 exercise to save.');
      return;
    }
    setSaving(true);
    setValidationError('');
    try {
      await onSave({
        id: editingTemplate?.id,
        name: cleanName,
        focus: focus.trim(),
        exerciseIds: selectedIds,
        startNow,
      });
      onClose();
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Unable to save workout.',
      );
    } finally {
      setSaving(false);
    }
  };

  const readyToSave = name.trim().length > 0 && selectedIds.length > 0 && !saving;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            ui.screen,
            styles.container,
            {
              paddingTop: safeTop,
              paddingBottom: keyboardVisible ? 0 : safeBottom,
            },
          ]}
        >
          <View style={styles.topBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>
                {editingTemplate ? 'Edit custom workout' : 'Custom workout'}
              </Text>
              <Text style={ui.body}>
                {editingTemplate
                  ? 'Rename your routine or adjust exercises'
                  : 'Name your split and pick exercises'}
              </Text>
            </View>
            <Pressable
              style={styles.closeBtn}
              disabled={saving}
              onPress={() => {
                if (saving) return;
                Keyboard.dismiss();
                onClose();
              }}
              hitSlop={8}
            >
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View style={styles.inputsRow}>
              <TextInput
                style={[ui.input, styles.nameInput]}
                placeholder="Workout name (e.g. Upper Hypertrophy)"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (validationError) setValidationError('');
                }}
                returnKeyType="next"
              />
              <TextInput
                style={ui.input}
                placeholder="Focus (optional, e.g. Chest · Back · Arms)"
                placeholderTextColor={colors.textMuted}
                value={focus}
                onChangeText={setFocus}
                returnKeyType="done"
              />
            </View>

            {selectedIds.length > 0 && (
              <View style={styles.selectedWrap}>
                <View style={ui.row}>
                  <Text style={ui.label}>Selected ({selectedIds.length})</Text>
                  <Pressable onPress={() => setSelectedIds([])}>
                    <Text style={styles.clearText}>Clear all</Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.selectedRow}
                >
                  {selectedIds.map((id) => {
                    const ex = EXERCISE_BY_ID[id];
                    if (!ex) return null;
                    return (
                      <Pressable
                        key={id}
                        style={styles.selectedChip}
                        onPress={() => toggleExercise(id)}
                      >
                        <Text style={styles.selectedChipText}>{ex.name}</Text>
                        <Ionicons name="close-circle" size={15} color={colors.volt} />
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View style={styles.searchWrap}>
              <Ionicons name="search" size={18} color={colors.volt} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search exercises (e.g. bench, squat, curl)"
                placeholderTextColor={colors.textMuted}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
              />
              {!!query && (
                <Pressable onPress={() => setQuery('')} hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </Pressable>
              )}
            </View>

            {!trimmedQuery && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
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
            )}

            <View style={ui.row}>
              <Text style={ui.label}>
                {trimmedQuery
                  ? `Matches for "${trimmedQuery}" (${results.length})`
                  : `Exercises (${results.length})`}
              </Text>
              <Text style={ui.muted}>Tap to add/remove</Text>
            </View>

            {results.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Ionicons name="barbell-outline" size={32} color={colors.textMuted} />
                <Text style={ui.body}>No matching exercises found.</Text>
                {!!trimmedQuery && (
                  <Pressable style={ui.chip} onPress={() => setQuery('')}>
                    <Text style={styles.chipTextOn}>Clear search</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <View style={styles.exerciseList}>
                {results.map((item) => (
                  <ExerciseCard
                    key={item.id}
                    exercise={item}
                    added={selectedSet.has(item.id)}
                    onPress={() => toggleExercise(item.id)}
                  />
                ))}
              </View>
            )}
          </ScrollView>

          {!keyboardVisible && (
            <View style={styles.footerWrap}>
              {!!validationError && (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={15} color={colors.danger} />
                  <Text style={styles.errorText}>{validationError}</Text>
                </View>
              )}
              <View style={styles.footer}>
                <Pressable
                  style={[ui.buttonSecondary, styles.footerBtn, !readyToSave && styles.dimmed]}
                  disabled={saving}
                  onPress={() => void handleSave(false)}
                >
                  <Ionicons name="bookmark-outline" size={17} color={colors.text} />
                  <Text style={ui.buttonSecondaryText}>
                    {saving ? 'Saving...' : editingTemplate ? 'Save changes' : 'Save'}
                  </Text>
                </Pressable>
                <Pressable
                  style={[ui.button, styles.footerBtnPrimary, !readyToSave && styles.dimmed]}
                  disabled={saving}
                  onPress={() => void handleSave(true)}
                >
                  <Ionicons name="play" size={17} color={colors.black} />
                  <Text style={ui.buttonText}>
                    {saving ? 'Saving...' : 'Save & Start'}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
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
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  inputsRow: { gap: spacing.xs },
  nameInput: { fontWeight: '700' },
  selectedWrap: { gap: 6 },
  clearText: { color: colors.danger, fontSize: 12, fontWeight: '700' },
  selectedRow: { gap: spacing.xs, paddingRight: spacing.lg },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.voltDim,
    borderColor: colors.voltBorder,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  selectedChipText: { color: colors.volt, fontSize: 12, fontWeight: '700' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.voltBorder,
    paddingHorizontal: spacing.md,
  },
  searchInput: { flex: 1, color: colors.text, paddingVertical: 11, fontSize: 15 },
  chipRow: { gap: spacing.sm, paddingRight: spacing.lg },
  chipTextOn: { color: colors.volt, fontWeight: '700' },
  exerciseList: { gap: spacing.sm },
  emptyWrap: { alignItems: 'center', paddingVertical: 32, gap: spacing.sm },
  footerWrap: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.dangerDim,
    borderRadius: radius.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  errorText: { color: colors.danger, fontSize: 12, fontWeight: '700', flex: 1 },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  footerBtn: { flex: 1 },
  footerBtnPrimary: { flex: 1.3 },
  dimmed: { opacity: 0.65 },
});
