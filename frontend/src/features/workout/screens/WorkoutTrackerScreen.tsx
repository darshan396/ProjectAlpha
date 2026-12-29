import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ConfirmModal from '../../../components/ConfirmModal';
import { EXERCISE_BY_ID } from '../../../constants/exercises';
import type { AppStackParams, TabParams } from '../../../navigation/types';
import { usePreferences } from '../../../store/preferences';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { formatDate, formatWeight } from '../../../utils/format';
import { saveWorkout } from '../api';
import CustomWorkoutModal from '../components/CustomWorkoutModal';
import ExercisePicker from '../components/ExercisePicker';
import LogExerciseCard from '../components/LogExerciseCard';
import PredefinedWorkoutsModal from '../components/PredefinedWorkoutsModal';
import RestTimerBanner from '../components/RestTimerBanner';
import SummaryCard from '../components/SummaryCard';
import { PREDEFINED_WORKOUTS, summarize, useWorkout } from '../store';
import type { WorkoutTemplate } from '../types';
import s from './WorkoutTrackerScreen.styles';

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
    saveCustomTemplate,
    updateCustomTemplate,
    deleteCustomTemplate,
    removePredefinedTemplate,
    restorePredefinedTemplate,
    restoreAllPredefined,
    completeWorkout,
    reset,
  } = useWorkout();
  const xp = useSession((x) => x.xp);
  const addXp = useSession((x) => x.addXp);
  const { unit, toggleUnit } = usePreferences();

  const [picking, setPicking] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [predefinedModalOpen, setPredefinedModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [rest, setRest] = useState<ActiveRest | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);

  const activeExerciseIds = useMemo(
    () => exercises.map((e) => e.exerciseId),
    [exercises],
  );

  const visiblePredefined = useMemo(() => {
    const hidden = new Set(hiddenPredefinedIds);
    return PREDEFINED_WORKOUTS.filter((tpl) => !hidden.has(tpl.id));
  }, [hiddenPredefinedIds]);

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
    setEditingTemplate(null);
    setCustomModalOpen(true);
  };

  const openEditCustom = (tpl: WorkoutTemplate) => {
    setEditingTemplate(tpl);
    setCustomModalOpen(true);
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
    setConfirmState({
      title: 'Delete custom workout?',
      message: `Remove "${tpl.name}" from your saved workouts?`,
      confirmLabel: 'Delete',
      destructive: true,
      icon: 'trash-outline',
      onConfirm: () => {
        setConfirmState(null);
        deleteCustomTemplate(tpl.id);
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
    setSaving(true);
    try {
      await saveWorkout(summary);
      const receipt = completeWorkout(xp);
      addXp(receipt.xp);
      setRest(null);
      nav.navigate('Receipt', { receipt });
    } catch {
      setConfirmState({
        title: 'Not saved',
        message: 'Check your connection and try again.',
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
    const previewNames = tpl.exerciseIds
      .slice(0, 3)
      .map((id) => EXERCISE_BY_ID[id]?.name)
      .filter((name): name is string => Boolean(name));
    const extraCount = Math.max(0, tpl.exerciseIds.length - previewNames.length);
    const iconName = custom ? 'sparkles-outline' : TEMPLATE_ICONS[tpl.id] ?? 'barbell-outline';

    return (
      <Pressable
        key={tpl.id}
        style={[s.templateCard, custom && s.customCard]}
        onPress={() => startTemplate(tpl)}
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
              <Text style={ui.body} numberOfLines={1}>
                {tpl.focus}
              </Text>
            </View>
          </View>

          <View style={s.templateActions}>
            {custom && (
              <Pressable
                style={s.editTplBtn}
                onPress={(e) => {
                  e.stopPropagation?.();
                  openEditCustom(tpl);
                }}
                hitSlop={8}
                accessibilityLabel={`Rename or edit ${tpl.name}`}
              >
                <Ionicons name="create-outline" size={15} color={colors.text} />
              </Pressable>
            )}
            <Pressable
              style={s.deleteTplBtn}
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
              <Ionicons
                name={custom ? 'trash-outline' : 'close'}
                size={15}
                color={colors.danger}
              />
            </Pressable>
            <View style={s.playPill}>
              <Ionicons name="play" size={12} color={colors.black} />
              <Text style={s.playText}>Start</Text>
            </View>
          </View>
        </View>

        {previewNames.length > 0 && (
          <View style={s.exercisePreviewRow}>
            {previewNames.map((name) => (
              <View key={name} style={s.previewPill}>
                <Text style={s.previewText}>{name}</Text>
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

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={[s.content, { paddingTop: Math.max(20, insets.top + 12) }]}
      keyboardShouldPersistTaps="handled"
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

      <SummaryCard data={summary} elapsedSec={startedAt ? elapsedSec : undefined} />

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
                onPress={() => setPicking(true)}
              >
                <Ionicons name="flash-outline" size={17} color={colors.volt} />
                <Text style={ui.buttonSecondaryText}>Quick add</Text>
              </Pressable>
            </View>
          </LinearGradient>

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
        <LogExerciseCard key={e.exerciseId} entry={e} onStartRest={startRest} />
      ))}

      {exercises.length > 0 && (
        <>
          <Pressable style={ui.buttonSecondary} onPress={() => setPicking(true)}>
            <Ionicons name="add-circle-outline" size={19} color={colors.volt} />
            <Text style={ui.buttonSecondaryText}>Add exercise</Text>
          </Pressable>

          <Pressable style={[ui.button, off && s.off]} disabled={off} onPress={finish}>
            <Ionicons name="checkmark-circle" size={19} color={colors.black} />
            <Text style={ui.buttonText}>{saving ? 'Saving...' : 'Finish workout'}</Text>
          </Pressable>
        </>
      )}

      <ExercisePicker
        visible={picking}
        selectedIds={activeExerciseIds}
        onClose={() => setPicking(false)}
        onPick={add}
      />

      <CustomWorkoutModal
        visible={customModalOpen}
        editingTemplate={editingTemplate}
        initialName={activeTitle ?? ''}
        initialExerciseIds={activeExerciseIds}
        onClose={() => {
          setCustomModalOpen(false);
          setEditingTemplate(null);
        }}
        onSave={({ id, name, focus, exerciseIds, startNow }) => {
          if (id) {
            updateCustomTemplate(id, { name, focus, exerciseIds });
            if (startNow) {
              startTemplate({
                id,
                name,
                focus: focus || `${exerciseIds.length} exercises`,
                exerciseIds,
                estMinutes: Math.max(15, exerciseIds.length * 10),
                isCustom: true,
              });
            }
          } else {
            const created = saveCustomTemplate(name, focus, exerciseIds);
            if (startNow) {
              startTemplate(created);
            }
          }
        }}
      />

      <PredefinedWorkoutsModal
        visible={predefinedModalOpen}
        allTemplates={PREDEFINED_WORKOUTS}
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
