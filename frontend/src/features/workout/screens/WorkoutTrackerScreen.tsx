import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParams, TabParams } from '../../../navigation/types';
import { useSession } from '../../../store/session';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { saveWorkout } from '../api';
import ExercisePicker from '../components/ExercisePicker';
import LogExerciseCard from '../components/LogExerciseCard';
import RestTimerBanner from '../components/RestTimerBanner';
import SummaryCard from '../components/SummaryCard';
import { summarize, useWorkout } from '../store';
import s from './WorkoutTrackerScreen.styles';

const QUICK_TEMPLATES: ReadonlyArray<{
  id: string;
  name: string;
  subtitle: string;
  exerciseIds: readonly string[];
}> = [
  {
    id: 'push',
    name: 'Push Day',
    subtitle: 'Chest, shoulders & triceps · 5 exercises',
    exerciseIds: [
      'bench-press',
      'incline-dumbbell-press',
      'overhead-press',
      'lateral-raise',
      'tricep-pushdown',
    ],
  },
  {
    id: 'pull',
    name: 'Pull Day',
    subtitle: 'Back, rear delts & biceps · 5 exercises',
    exerciseIds: [
      'deadlift',
      'pull-ups',
      'barbell-row',
      'face-pull',
      'barbell-curl',
    ],
  },
  {
    id: 'legs',
    name: 'Leg Day',
    subtitle: 'Quads, hamstrings & calves · 5 exercises',
    exerciseIds: [
      'back-squat',
      'romanian-deadlift',
      'leg-press',
      'leg-curl',
      'calf-raise',
    ],
  },
];

interface ActiveRest {
  label: string;
  remaining: number;
  total: number;
}

export default function WorkoutTrackerScreen(_: BottomTabScreenProps<TabParams, 'Workout'>) {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<AppStackParams>>();
  const { exercises, startedAt, add, addMany, completeWorkout, reset } = useWorkout();
  const xp = useSession((x) => x.xp);
  const addXp = useSession((x) => x.addXp);
  const { unit, toggleUnit } = usePreferences();

  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [rest, setRest] = useState<ActiveRest | null>(null);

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

  const summary = summarize(exercises, startedAt);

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

  const confirmDiscard = () => {
    Alert.alert('Discard workout?', 'All unlogged sets in this session will be cleared.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          setRest(null);
          reset();
        },
      },
    ]);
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
      Alert.alert('Not saved', 'Check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const off = !summary.sets || saving;

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={[s.content, { paddingTop: Math.max(20, insets.top + 12) }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={ui.row}>
        <Text style={ui.title}>Workout</Text>
        <View style={s.headerActions}>
          <Pressable style={[ui.chip, ui.chipOn]} onPress={toggleUnit}>
            <Ionicons name="scale-outline" size={14} color={colors.volt} />
            <Text style={s.unitText}>{unit}</Text>
          </Pressable>
          {exercises.length > 0 && (
            <Pressable style={s.discardBtn} onPress={confirmDiscard} accessibilityLabel="Discard workout">
              <Ionicons name="trash-outline" size={17} color={colors.danger} />
            </Pressable>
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
          <View style={s.emptyCard}>
            <Ionicons name="barbell-outline" size={38} color={colors.volt} />
            <Text style={ui.h2}>Ready to train?</Text>
            <Text style={s.emptyText}>
              Pick exercises from the library or launch a quick-start split below.
            </Text>
          </View>

          <View style={s.templatesSection}>
            <Text style={ui.label}>Quick start</Text>
            <View style={s.templateGrid}>
              {QUICK_TEMPLATES.map((tpl) => (
                <Pressable
                  key={tpl.id}
                  style={s.templateCard}
                  onPress={() => addMany(tpl.exerciseIds)}
                >
                  <View style={s.templateInfo}>
                    <Text style={ui.h2}>{tpl.name}</Text>
                    <Text style={ui.body}>{tpl.subtitle}</Text>
                  </View>
                  <View style={s.templateIcon}>
                    <Ionicons name="play" size={16} color={colors.volt} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}

      {exercises.map((e) => (
        <LogExerciseCard key={e.exerciseId} entry={e} onStartRest={startRest} />
      ))}

      <Pressable style={ui.buttonSecondary} onPress={() => setPicking(true)}>
        <Ionicons name="add-circle-outline" size={19} color={colors.volt} />
        <Text style={ui.buttonSecondaryText}>Add exercise</Text>
      </Pressable>

      <Pressable style={[ui.button, off && s.off]} disabled={off} onPress={finish}>
        <Ionicons name="checkmark-circle" size={19} color={colors.black} />
        <Text style={ui.buttonText}>{saving ? 'Saving...' : 'Finish workout'}</Text>
      </Pressable>

      <ExercisePicker
        visible={picking}
        selectedIds={exercises.map((e) => e.exerciseId)}
        onClose={() => setPicking(false)}
        onPick={add}
      />
    </ScrollView>
  );
}
