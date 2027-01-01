import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfirmModal from '../../../components/ConfirmModal';
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import { withAlpha } from '../../../constants/tiers';
import type { AppStackParams, TabParams } from '../../../navigation/types';
import { ApiError } from '../../../services/apiClient';
import { usePreferences } from '../../../store/preferences';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import { formatDate, formatWeight } from '../../../utils/format';
import {
  createWorkoutRoutine,
  deleteWorkoutRoutine,
  getWorkoutRoutines,
  saveWorkout,
  updateWorkoutRoutine,
} from '../api';
import ActiveExerciseEditModal from '../components/ActiveExerciseEditModal';
import CustomWorkoutModal from '../components/CustomWorkoutModal';
import ExercisePicker from '../components/ExercisePicker';
import LogExerciseCard from '../components/LogExerciseCard';
import PredefinedWorkoutsModal from '../components/PredefinedWorkoutsModal';
import RestTimerBanner from '../components/RestTimerBanner';
import SummaryCard from '../components/SummaryCard';
import WorkoutTemplateEditModal, {
  type ExercisePlanMap,
} from '../components/WorkoutTemplateEditModal';
import { PREDEFINED_WORKOUTS, summarize, useWorkout } from '../store';
import type {
  RoutineExercisePayload,
  WorkoutRoutine,
  WorkoutTemplate,
} from '../types';
import s from './WorkoutTrackerScreen.styles';
import WorkoutStreakCard from '../components/WorkoutStreakCard';

interface ActiveRest {
  label: string;
  remaining: number;
  total: number;
}

interface ConfirmDialogState {
  title: string;
  message: string;
  confirmLabel: string;
  destructive?: boolean;
  singleAction?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  onConfirm: () => void;
}

const TEMPLATE_ICONS: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
  'pre-push': 'barbell-outline',
  'pre-pull': 'fitness-outline',
  'pre-legs': 'flash-outline',
  'pre-upper': 'trophy-outline',
  'pre-core': 'flame-outline',
};

function mapRoutineToTemplate(routine: WorkoutRoutine): WorkoutTemplate {
  const ordered = [...routine.exercises].sort(
    (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0),
  );
  const exercisePlans: ExercisePlanMap = {};
  const exerciseIds: string[] = [];
  let totalSets = 0;

  for (const item of ordered) {
    exerciseIds.push(item.exercise_slug);
    exercisePlans[item.exercise_slug] = {
      sets: Math.max(1, item.target_sets),
      reps: Math.max(1, item.target_reps),
    };
    totalSets += Math.max(1, item.target_sets);
  }

  return {
    id: String(routine.id),
    name: routine.name,
    focus: routine.focus ?? '',
    exerciseIds,
    exercisePlans,
    estMinutes: Math.max(
      15,
      totalSets > 0 ? Math.round(totalSets * 3) : exerciseIds.length * 10,
    ),
    isCustom: true,
  };
}

function buildRoutineExercises(
  exerciseIds: readonly string[],
  plan?: ExercisePlanMap,
): RoutineExercisePayload[] {
  return exerciseIds.map((slug) => {
    const def = EXERCISE_BY_ID[slug];
    const target = plan?.[slug];
    return {
      exercise_slug: slug,
      target_sets: Math.max(1, target?.sets ?? def?.defaultSets ?? 3),
      target_reps: Math.max(1, target?.reps ?? def?.defaultTarget ?? 10),
    };
  });
}

export default function WorkoutTrackerScreen(_?: BottomTabScreenProps<TabParams, 'Workout'>) {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<AppStackParams>>();
  const {
    exercises,
    activeTitle,
    startedAt,
    history,
    customTemplates,
    hiddenPredefinedIds,
    add,
    startTemplate,
    setCustomTemplates,
    upsertCustomTemplate,
    deleteCustomTemplate,
    removePredefinedTemplate,
    restorePredefinedTemplate,
    restoreAllPredefined,
    completeWorkout,
    reset,
  } = useWorkout();
  const userName = useSession((x) => x.name);
  const xp = useSession((x) => x.xp);
  const addXp = useSession((x) => x.addXp);
  const signOut = useSession((x) => x.signOut);
  const { unit, toggleUnit } = usePreferences();

  const [picking, setPicking] = useState(false);
  const [swapTargetId, setSwapTargetId] = useState<string | null>(null);
  const [editingActiveId, setEditingActiveId] = useState<string | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<{
    template: WorkoutTemplate;
    isCustom: boolean;
  } | null>(null);
  const [predefinedOverrides, setPredefinedOverrides] = useState<
    Record<string, WorkoutTemplate>
  >({});
  const [predefinedModalOpen, setPredefinedModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingRoutines, setLoadingRoutines] = useState(false);
  const [routinesError, setRoutinesError] = useState<string | null>(null);
  const [routinesUnauthorized, setRoutinesUnauthorized] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [rest, setRest] = useState<ActiveRest | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);

  const activeExerciseIds = useMemo(
    () => exercises.map((e) => e.exerciseId),
    [exercises],
  );

  const allPredefined = useMemo(
    () => PREDEFINED_WORKOUTS.map((tpl) => predefinedOverrides[tpl.id] ?? tpl),
    [predefinedOverrides],
  );

  const visiblePredefined = useMemo(() => {
    const hidden = new Set(hiddenPredefinedIds);
    return allPredefined.filter((tpl) => !hidden.has(tpl.id));
  }, [allPredefined, hiddenPredefinedIds]);

  const editingActiveEntry = useMemo(
    () => exercises.find((e) => e.exerciseId === editingActiveId) ?? null,
    [exercises, editingActiveId],
  );

  const loadRoutines = useCallback(
    async (isCancelled: () => boolean = () => false, isRefresh = false) => {
      if (!userName) {
        setCustomTemplates([]);
        setLoadingRoutines(false);
        setRefreshing(false);
        setRoutinesError(null);
        setRoutinesUnauthorized(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoadingRoutines(true);
      }
      setRoutinesError(null);
      setRoutinesUnauthorized(false);
      try {
        const routines = await getWorkoutRoutines();
        if (isCancelled()) return;
        setCustomTemplates(routines.map(mapRoutineToTemplate));
      } catch (err) {
        if (isCancelled()) return;
        setRoutinesUnauthorized(err instanceof ApiError && err.status === 401);
        setRoutinesError(
          err instanceof Error
            ? err.message
            : 'Unable to sync custom routines.',
        );
      } finally {
        if (!isCancelled()) {
          setLoadingRoutines(false);
          setRefreshing(false);
        }
      }
    },
    [userName, setCustomTemplates],
  );

  useEffect(() => {
    let cancelled = false;
    void loadRoutines(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [loadRoutines]);

  useEffect(() => {
    if (!startedAt) {
      setElapsedSec(0);
      return;
    }
    const update = () => setElapsedSec(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const restRunning = Boolean(rest && rest.remaining > 0);
  useEffect(() => {
    if (!restRunning) return;
    const id = setInterval(() => {
      setRest((prev) => (prev ? { ...prev, remaining: Math.max(0, prev.remaining - 1) } : null));
    }, 1000);
    return () => clearInterval(id);
  }, [restRunning]);

  const summary = summarize(exercises, startedAt, activeTitle);

  const startRest = (label: string, seconds: number) => {
    setRest({ label, remaining: seconds, total: seconds });
  };

  const adjustRest = (delta: number) => {
    setRest((prev) => {
      if (!prev) return null;
      const nextRemaining = Math.max(0, prev.remaining + delta);
      return {
        ...prev,
        remaining: nextRemaining,
        total: Math.max(prev.total, nextRemaining),
      };
    });
  };

  const openCreateCustom = () => {
    setCustomModalOpen(true);
  };

  const openTemplateEditor = (tpl: WorkoutTemplate, isCustom: boolean) => {
    setEditTarget({ template: tpl, isCustom });
  };

  const confirmStartTemplate = (tpl: WorkoutTemplate) => {
    const plan = tpl.exercisePlans;
    const totalSets = tpl.exerciseIds.reduce(
      (sum, id) => sum + (plan?.[id]?.sets ?? EXERCISE_BY_ID[id]?.defaultSets ?? 3),
      0,
    );
    setConfirmState({
      title: `Start ${tpl.name}?`,
      message: `${tpl.exerciseIds.length} exercises · ${totalSets} sets${
        tpl.estMinutes ? ` · ~${tpl.estMinutes} min` : ''
      }. Ready to begin?`,
      confirmLabel: 'Start workout',
      icon: 'play-circle-outline',
      onConfirm: () => {
        setConfirmState(null);
        const tplWithPlan = plan ? { ...tpl, exercisePlans: plan } : tpl;
        startTemplate(tplWithPlan);
      },
    });
  };

  const handleSaveTemplateEdit = async ({
    template,
    isCustom,
    name,
    focus,
    exerciseIds,
    plan,
  }: {
    template: WorkoutTemplate;
    isCustom: boolean;
    name: string;
    focus: string;
    exerciseIds: string[];
    plan: ExercisePlanMap;
  }) => {
    const resolvedFocus = focus.trim() || `${exerciseIds.length} exercises`;
    const totalSets = exerciseIds.reduce((sum, id) => sum + (plan[id]?.sets ?? 3), 0);
    const estMinutes = Math.max(10, Math.round(totalSets * 3));

    if (isCustom) {
      const updated = await updateWorkoutRoutine(template.id, {
        name,
        focus: focus.trim() || null,
        exercises: buildRoutineExercises(exerciseIds, plan),
      });
      const mapped = mapRoutineToTemplate(updated);
      upsertCustomTemplate(mapped);
    } else {
      setPredefinedOverrides((prev) => ({
        ...prev,
        [template.id]: {
          ...template,
          name,
          focus: resolvedFocus,
          exerciseIds,
          exercisePlans: plan,
          estMinutes,
        },
      }));
    }
  };

  const handlePickerPick = (exerciseId: string) => {
    if (!swapTargetId) {
      add(exerciseId);
      return;
    }
    if (exerciseId !== swapTargetId) {
      const existsInOtherSlot = exercises.some(
        (entry) => entry.exerciseId === exerciseId,
      );
      if (!existsInOtherSlot) {
        useWorkout.setState((prev) => ({
          exercises: prev.exercises.map((entry) =>
            entry.exerciseId === swapTargetId ? { ...entry, exerciseId } : entry,
          ),
        }));
      }
    }
    setSwapTargetId(null);
    setPicking(false);
  };

  const confirmDeleteActiveExercise = (exerciseId: string) => {
    const exName = EXERCISE_BY_ID[exerciseId]?.name ?? 'this exercise';
    setConfirmState({
      title: 'Delete exercise?',
      message: `Remove "${exName}" and its sets from this active workout?`,
      confirmLabel: 'Delete',
      destructive: true,
      icon: 'trash-outline',
      onConfirm: () => {
        setConfirmState(null);
        useWorkout.setState((prev) => ({
          exercises: prev.exercises.filter((entry) => entry.exerciseId !== exerciseId),
        }));
      },
    });
  };

  const confirmDiscard = () => {
    setConfirmState({
      title: 'Discard workout?',
      message: 'All unlogged sets in this session will be cleared.',
      confirmLabel: 'Discard',
      destructive: true,
      icon: 'trash-outline',
      onConfirm: () => {
        setConfirmState(null);
        setRest(null);
        reset();
      },
    });
  };

  const confirmDeleteCustom = (tpl: WorkoutTemplate) => {
    if (deletingId) return;
    setConfirmState({
      title: 'Delete custom workout?',
      message: `Remove "${tpl.name}" from your saved workouts?`,
      confirmLabel: 'Delete',
      destructive: true,
      icon: 'trash-outline',
      onConfirm: () => {
        setConfirmState(null);
        void (async () => {
          setDeletingId(tpl.id);
          try {
            await deleteWorkoutRoutine(tpl.id);
            deleteCustomTemplate(tpl.id);
          } catch (err) {
            if (err instanceof ApiError && err.status === 404) {
              deleteCustomTemplate(tpl.id);
              return;
            }
            setConfirmState({
              title: 'Could not delete',
              message:
                err instanceof Error
                  ? err.message
                  : 'Check your connection and try again.',
              confirmLabel: 'OK',
              singleAction: true,
              icon: 'cloud-offline-outline',
              onConfirm: () => setConfirmState(null),
            });
          } finally {
            setDeletingId(null);
          }
        })();
      },
    });
  };

  const confirmRemovePredefined = (tpl: WorkoutTemplate) => {
    setConfirmState({
      title: 'Remove predefined workout?',
      message: `Hide "${tpl.name}" from this list? You can add it back anytime.`,
      confirmLabel: 'Remove',
      destructive: true,
      icon: 'close-circle-outline',
      onConfirm: () => {
        setConfirmState(null);
        removePredefinedTemplate(tpl.id);
      },
    });
  };

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveWorkout(summary);
      const receipt = completeWorkout(xp);
      addXp(receipt.xp);
      setRest(null);
      nav.navigate('Receipt', { receipt });
    } catch (err) {
      setConfirmState({
        title: 'Not saved',
        message:
          err instanceof Error
            ? err.message
            : 'Check your connection and try again.',
        confirmLabel: 'OK',
        singleAction: true,
        icon: 'cloud-offline-outline',
        onConfirm: () => setConfirmState(null),
      });
    } finally {
      setSaving(false);
    }
  };

  const renderTemplateCard = (tpl: WorkoutTemplate, custom = false) => {
    const plan = tpl.exercisePlans;
    const previewPills = tpl.exerciseIds
      .slice(0, 3)
      .map((id) => {
        const def = EXERCISE_BY_ID[id] as { name?: string; type?: string } | undefined;
        if (!def?.name) return null;
        const target = plan?.[id];
        const suffix = target
          ? ` · ${target.sets}×${target.reps}${def.type === 'time' ? 's' : ''}`
          : '';
        return { key: id, label: `${def.name}${suffix}` };
      })
      .filter((item): item is { key: string; label: string } => Boolean(item));
    const extraCount = Math.max(0, tpl.exerciseIds.length - previewPills.length);
    const iconName = custom ? 'sparkles-outline' : TEMPLATE_ICONS[tpl.id] ?? 'barbell-outline';

    return (
      <Pressable
        key={tpl.id}
        style={[s.templateCard, custom && s.customCard]}
        onPress={() => openTemplateEditor(tpl, custom)}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${tpl.name}`}
      >
        <View style={s.templateTop}>
          <View style={s.templateIdentity}>
            <View style={[s.templateIconWrap, custom && s.customIconWrap]}>
              <Ionicons
                name={iconName}
                size={18}
                color={custom ? colors.cyan : colors.volt}
              />
            </View>
            <View style={{ flex: 1, gap: 1 }}>
              <Text style={ui.h2} numberOfLines={1}>
                {tpl.name}
              </Text>
              {!!tpl.focus && (
                <Text style={ui.body} numberOfLines={1}>
                  {tpl.focus}
                </Text>
              )}
            </View>
          </View>

          <View style={s.templateActions}>
            <Pressable
              style={s.editTplBtn}
              onPress={(e) => {
                e.stopPropagation?.();
                openTemplateEditor(tpl, custom);
              }}
              hitSlop={8}
              accessibilityLabel={`Edit ${tpl.name}`}
            >
              <Ionicons name="create-outline" size={15} color={colors.text} />
            </Pressable>
            <Pressable
              style={[s.deleteTplBtn, custom && deletingId === tpl.id && s.off]}
              disabled={custom && deletingId === tpl.id}
              onPress={(e) => {
                e.stopPropagation?.();
                if (custom) {
                  confirmDeleteCustom(tpl);
                } else {
                  confirmRemovePredefined(tpl);
                }
              }}
              hitSlop={8}
              accessibilityLabel={`Remove ${tpl.name}`}
            >
              {custom && deletingId === tpl.id ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Ionicons
                  name={custom ? 'trash-outline' : 'close'}
                  size={15}
                  color={colors.danger}
                />
              )}
            </Pressable>
            <Pressable
              style={s.playPill}
              onPress={(e) => {
                e.stopPropagation?.();
                confirmStartTemplate(tpl);
              }}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Start ${tpl.name}`}
            >
              <Ionicons name="play" size={12} color={colors.black} />
              <Text style={s.playText}>Start</Text>
            </Pressable>
          </View>
        </View>

        {previewPills.length > 0 && (
          <View style={s.exercisePreviewRow}>
            {previewPills.map((pill) => (
              <View key={pill.key} style={s.previewPill}>
                <Text style={s.previewText}>{pill.label}</Text>
              </View>
            ))}
            {extraCount > 0 && (
              <View style={s.previewPill}>
                <Text style={s.previewText}>+{extraCount} more</Text>
              </View>
            )}
          </View>
        )}

        <View style={s.templateFooter}>
          <View style={s.metaChip}>
            <Ionicons name="barbell-outline" size={12} color={colors.textMuted} />
            <Text style={s.metaText}>{tpl.exerciseIds.length} exercises</Text>
          </View>
          {!!tpl.estMinutes && (
            <View style={s.metaChip}>
              <Ionicons name="time-outline" size={12} color={colors.textMuted} />
              <Text style={s.metaText}>~{tpl.estMinutes} min</Text>
            </View>
          )}
        </View>
      </Pressable>
    );
  };

  const off = !summary.sets || saving;

  const confirmFinish = () => {
    if (off) return;
    const incompleteSets = exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((st) => !st.done).length,
      0,
    );
    const stats = `${summary.sets} ${summary.sets === 1 ? 'set' : 'sets'} · ${formatWeight(summary.volumeKg, unit)}`;
    const message =
      incompleteSets > 0
        ? `${stats}. You still have ${incompleteSets} unchecked ${incompleteSets === 1 ? 'set' : 'sets'} that won't be logged. Finish anyway?`
        : `${stats}. Save and complete this workout?`;

    setConfirmState({
      title: 'Finish workout?',
      message,
      confirmLabel: 'Finish workout',
      icon: 'checkmark-circle-outline',
      onConfirm: () => {
        setConfirmState(null);
        void finish();
      },
    });
  };

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={[s.content, { paddingTop: Math.max(20, insets.top + 12) }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        exercises.length === 0 ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadRoutines(() => false, true)}
            tintColor={colors.volt}
          />
        ) : undefined
      }
    >
      <View style={ui.row}>
        <View style={s.headerLeft}>
          <Text style={ui.title}>Workout</Text>
          {exercises.length > 0 && (
            <View style={s.activeBadge}>
              <View style={s.activeDot} />
              <Text style={s.activeBadgeText}>{activeTitle ?? 'Active Session'}</Text>
            </View>
          )}
        </View>

        <View style={s.headerActions}>
          <Pressable style={[ui.chip, ui.chipOn]} onPress={toggleUnit}>
            <Ionicons name="scale-outline" size={14} color={colors.volt} />
            <Text style={s.unitText}>{unit}</Text>
          </Pressable>

          {exercises.length > 0 && (
            <>
              <Pressable
                style={[ui.chip, s.saveChip]}
                onPress={openCreateCustom}
                accessibilityLabel="Save as custom workout"
              >
                <Ionicons name="bookmark-outline" size={14} color={colors.cyan} />
                <Text style={s.saveChipText}>Save</Text>
              </Pressable>
              <Pressable
                style={s.discardBtn}
                onPress={confirmDiscard}
                accessibilityLabel="Discard workout"
              >
                <Ionicons name="trash-outline" size={17} color={colors.danger} />
              </Pressable>
            </>
          )}
        </View>
      </View>

{exercises.length > 0 ? (
        <SummaryCard data={summary} elapsedSec={startedAt ? elapsedSec : undefined} />
      ) : (
        <WorkoutStreakCard history={history} />
      )}
      {rest && (
        <RestTimerBanner
          label={rest.label}
          remaining={rest.remaining}
          total={rest.total}
          onAdjust={adjustRest}
          onSkip={() => setRest(null)}
        />
      )}

      {!exercises.length && (
        <>
          <LinearGradient
            colors={[colors.voltDim, colors.surface] as const}
            style={s.builderCard}
          >
            <View style={s.builderTop}>
              <View style={s.builderIcon}>
                <Ionicons name="construct" size={22} color={colors.black} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={ui.h2}>Build custom workout</Text>
                <Text style={ui.body}>
                  Combine any exercises into your own reusable routine.
                </Text>
              </View>
            </View>

            <View style={s.builderActions}>
              <Pressable style={[ui.button, s.builderBtn]} onPress={openCreateCustom}>
                <Ionicons name="add-circle" size={18} color={colors.black} />
                <Text style={ui.buttonText}>Create custom</Text>
              </Pressable>
              <Pressable
                style={[ui.buttonSecondary, s.emptyBtn]}
                onPress={() => {
                  setSwapTargetId(null);
                  setPicking(true);
                }}
              >
                <Ionicons name="flash-outline" size={17} color={colors.volt} />
                <Text style={ui.buttonSecondaryText}>Quick add</Text>
              </Pressable>
            </View>
          </LinearGradient>

          {loadingRoutines && customTemplates.length === 0 && (
            <View style={local.syncRow}>
              <ActivityIndicator size="small" color={colors.volt} />
              <Text style={ui.muted}>Syncing custom workouts...</Text>
            </View>
          )}

          {routinesError && (
            <View style={local.errorRow}>
              <Text style={local.errorText}>{routinesError}</Text>
              <Pressable
                style={local.retryBtn}
                onPress={() => {
                  if (routinesUnauthorized) {
                    void signOut();
                  } else {
                    void loadRoutines();
                  }
                }}
                hitSlop={6}
              >
                <Text style={local.retryText}>
                  {routinesUnauthorized ? 'Log in' : 'Retry'}
                </Text>
              </Pressable>
            </View>
          )}

          {customTemplates.length > 0 && (
            <View style={s.sectionBlock}>
              <View style={s.sectionHeader}>
                <Text style={ui.label}>My custom workouts</Text>
                <Text style={s.sectionCount}>{customTemplates.length} saved</Text>
              </View>
              <View style={s.templateList}>
                {customTemplates.map((tpl) => renderTemplateCard(tpl, true))}
              </View>
            </View>
          )}

          <View style={s.sectionBlock}>
            <View style={s.sectionHeader}>
              <Text style={ui.label}>Predefined workouts</Text>
              <View style={s.sectionRight}>
                <Text style={s.sectionCount}>
                  {visiblePredefined.length}/{PREDEFINED_WORKOUTS.length}
                </Text>
                <Pressable
                  style={s.manageBtn}
                  onPress={() => setPredefinedModalOpen(true)}
                >
                  <Ionicons name="add" size={13} color={colors.volt} />
                  <Text style={s.manageBtnText}>Manage</Text>
                </Pressable>
              </View>
            </View>

            {visiblePredefined.length === 0 ? (
              <View style={s.emptyPredefined}>
                <Ionicons name="barbell-outline" size={28} color={colors.textMuted} />
                <Text style={ui.body}>All predefined workouts are hidden.</Text>
                <Pressable
                  style={ui.buttonSecondary}
                  onPress={() => setPredefinedModalOpen(true)}
                >
                  <Ionicons name="add-circle-outline" size={17} color={colors.volt} />
                  <Text style={ui.buttonSecondaryText}>Add predefined workouts</Text>
                </Pressable>
              </View>
            ) : (
              <View style={s.templateList}>
                {visiblePredefined.map((tpl) => renderTemplateCard(tpl, false))}
              </View>
            )}
          </View>

          {history.length > 0 && (
            <View style={s.sectionBlock}>
              <View style={s.sectionHeader}>
                <Text style={ui.label}>Recent sessions</Text>
                <Text style={s.sectionCount}>{history.length} logged</Text>
              </View>
              <View style={s.templateList}>
                {history.slice(0, 3).map((item, index) => (
                  <Pressable
                    key={item.id ?? `recent-${index}`}
                    style={s.recentCard}
                    onPress={() => nav.navigate('Receipt', { receipt: item })}
                  >
                    <View style={s.recentInfo}>
                      <Text style={ui.h2} numberOfLines={1}>
                        {item.title ?? 'Workout completed'}
                      </Text>
                      <Text style={ui.body}>
                        {formatDate(item.date)} · {item.sets} sets ·{' '}
                        {formatWeight(item.volumeKg, unit)}
                      </Text>
                    </View>
                    <Text style={s.recentXp}>+{item.xp} XP</Text>
                    <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </>
      )}

      {exercises.map((e) => (
        <View key={e.exerciseId} style={local.activeBlock}>
          <LogExerciseCard entry={e} onStartRest={startRest} />
          <View style={local.activeToolbar}>
            <Pressable
              style={local.toolChip}
              onPress={() => {
                setSwapTargetId(e.exerciseId);
                setPicking(true);
              }}
            >
              <Ionicons
                name="swap-horizontal-outline"
                size={13}
                color={colors.textSecondary}
              />
              <Text style={local.toolText}>Swap</Text>
            </Pressable>

            <Pressable
              style={local.toolChip}
              onPress={() => setEditingActiveId(e.exerciseId)}
            >
              <Ionicons name="create-outline" size={13} color={colors.volt} />
              <Text style={[local.toolText, { color: colors.volt }]}>
                Sets & reps
              </Text>
            </Pressable>

            <Pressable
              style={[local.toolChip, local.toolChipDanger]}
              onPress={() => confirmDeleteActiveExercise(e.exerciseId)}
              accessibilityLabel={`Delete ${EXERCISE_BY_ID[e.exerciseId]?.name ?? 'exercise'}`}
            >
              <Ionicons name="trash-outline" size={13} color={colors.danger} />
              <Text style={[local.toolText, { color: colors.danger }]}>
                Remove
              </Text>
            </Pressable>
          </View>
        </View>
      ))}

      {exercises.length > 0 && (
        <>
          <Pressable
            style={ui.buttonSecondary}
            onPress={() => {
              setSwapTargetId(null);
              setPicking(true);
            }}
          >
            <Ionicons name="add-circle-outline" size={19} color={colors.volt} />
            <Text style={ui.buttonSecondaryText}>Add exercise</Text>
          </Pressable>

          <Pressable style={[ui.button, off && s.off]} disabled={off} onPress={confirmFinish}>
            <Ionicons name="checkmark-circle" size={19} color={colors.black} />
            <Text style={ui.buttonText}>{saving ? 'Saving...' : 'Finish workout'}</Text>
          </Pressable>
        </>
      )}

      <ExercisePicker
        visible={picking}
        selectedIds={activeExerciseIds}
        onClose={() => {
          setPicking(false);
          setSwapTargetId(null);
        }}
        onPick={handlePickerPick}
      />

      <WorkoutTemplateEditModal
        visible={Boolean(editTarget)}
        template={editTarget?.template ?? null}
        isCustom={editTarget?.isCustom ?? false}
        initialPlan={editTarget?.template.exercisePlans}
        onClose={() => setEditTarget(null)}
        onSave={handleSaveTemplateEdit}
      />

      <ActiveExerciseEditModal
        visible={Boolean(editingActiveEntry)}
        exerciseId={editingActiveEntry?.exerciseId ?? null}
        sets={editingActiveEntry?.sets ?? []}
        unit={unit}
        onClose={() => setEditingActiveId(null)}
        onSave={(exerciseId, nextSets) => {
          useWorkout.setState((prev) => ({
            exercises: prev.exercises.map((entry) =>
              entry.exerciseId === exerciseId ? { ...entry, sets: nextSets } : entry,
            ),
          }));
          setEditingActiveId(null);
        }}
      />

      <CustomWorkoutModal
        visible={customModalOpen}
        initialName={activeTitle ?? ''}
        initialExerciseIds={activeExerciseIds}
        onClose={() => setCustomModalOpen(false)}
        onSave={async ({ id, name, focus, exerciseIds, startNow }) => {
          const exercisesPayload = buildRoutineExercises(exerciseIds);
          let savedTemplate: WorkoutTemplate;

          if (id) {
            const updated = await updateWorkoutRoutine(id, {
              name,
              focus: focus.trim() || null,
              exercises: exercisesPayload,
            });
            savedTemplate = mapRoutineToTemplate(updated);
          } else {
            const created = await createWorkoutRoutine({
              name,
              focus: focus.trim() || null,
              exercises: exercisesPayload,
            });
            savedTemplate = mapRoutineToTemplate(created);
          }

          upsertCustomTemplate(savedTemplate);
          if (startNow) {
            confirmStartTemplate(savedTemplate);
          }
        }}
      />

      <PredefinedWorkoutsModal
        visible={predefinedModalOpen}
        allTemplates={allPredefined}
        hiddenIds={hiddenPredefinedIds}
        onToggle={(id, isHidden) =>
          isHidden ? restorePredefinedTemplate(id) : removePredefinedTemplate(id)
        }
        onRestoreAll={restoreAllPredefined}
        onClose={() => setPredefinedModalOpen(false)}
      />

      <ConfirmModal
        visible={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        message={confirmState?.message ?? ''}
        confirmLabel={confirmState?.confirmLabel}
        destructive={confirmState?.destructive}
        singleAction={confirmState?.singleAction}
        icon={confirmState?.icon}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm()}
      />
    </ScrollView>
  );
}

const local = StyleSheet.create({
  activeBlock: {
    gap: 6,
  },
  activeToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toolChipDanger: {
    backgroundColor: withAlpha(colors.danger, 0.1),
    borderColor: withAlpha(colors.danger, 0.35),
  },
  toolText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.dangerDim,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  retryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: withAlpha(colors.danger, 0.5),
  },
  retryText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: '800',
  },
});