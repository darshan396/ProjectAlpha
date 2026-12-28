import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { OnboardingStackParamList } from '../../../navigation/OnboardingStack';
import { request } from '../../../services/apiClient';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { estimateOneRepMax, type LiftEntry } from '../types';
import s from '../Onboarding.styles';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingStrength'>;
type LiftKey = 'squat' | 'bench' | 'deadlift';

const LIFTS: { key: LiftKey; label: string }[] = [
  { key: 'squat', label: 'Squat' },
  { key: 'bench', label: 'Bench Press' },
  { key: 'deadlift', label: 'Deadlift' },
];

export default function OnboardingStrengthScreen({ route }: Props) {
  const insets = useSafeAreaInsets();
  const { draft } = route.params;

  const [lifts, setLifts] = useState<Record<LiftKey, LiftEntry>>({
    squat: draft.squat,
    bench: draft.bench,
    deadlift: draft.deadlift,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const completeOnboarding = useSession((x) => x.completeOnboarding);

  const oneRepMax = (lift: LiftEntry) =>
    !lift.skipped && lift.weight && lift.reps
      ? estimateOneRepMax(Number(lift.weight), Number(lift.reps))
      : null;

  const updateLift = (key: LiftKey, patch: Partial<LiftEntry>) => {
    setLifts((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
    if (error) setError('');
  };

  const finish = async (skipAll = false) => {
    if (loading) return;
    if (!skipAll) {
      for (const { key, label } of LIFTS) {
        const entry = lifts[key];
        if (entry.skipped) continue;
        if (!entry.weight && !entry.reps) continue;

        const w = Number(entry.weight);
        const r = Number(entry.reps);
        if (!Number.isFinite(w) || w <= 0) {
          setError(`Enter a valid weight for ${label}, or mark "I don't do this lift".`);
          return;
        }
        if (!Number.isInteger(r) || r < 1 || r > 10) {
          setError(`Reps for ${label} must be between 1 and 10.`);
          return;
        }
      }
    }

    setError('');
    setLoading(true);

    // height is typed in inches when the unit is lb
    const height = Number(draft.height);
    const payload = {
      display_name: draft.displayName,
      handle: draft.handle,
      dob: draft.dob,
      body_weight: Number(draft.bodyWeight),
      unit: draft.unit,
      strength_standard: draft.standard,
      days_per_week: draft.daysPerWeek,
      estimated_1rm: {
        squat: skipAll ? null : oneRepMax(lifts.squat),
        bench: skipAll ? null : oneRepMax(lifts.bench),
        deadlift: skipAll ? null : oneRepMax(lifts.deadlift),
      },
      height_cm: height > 0 ? (draft.unit === 'lb' ? Math.round(height * 2.54) : height) : null,
      experience: draft.experience,
      level:
        draft.experience === '1_2y' || draft.experience === 'over_2y'
          ? 'intermediate'
          : 'beginner',
      main_goal: draft.goal,
      country: draft.country || null,
      region: draft.region || null,
    };

    try {
      await request(
        '/users/me/onboarding',
        { ok: true },
        { method: 'POST', body: JSON.stringify(payload) },
      );
      completeOnboarding(draft.displayName);
    } catch (e) {
      setError((e as Error).message || 'Could not save your profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.obsidian, colors.bg, '#0E141B'] as const} style={s.flex}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            s.scroll,
            { paddingTop: Math.max(20, insets.top + 12), paddingBottom: Math.max(24, insets.bottom + 12) },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.header}>
            <View style={s.progressRow}>
              <View style={[s.progressDot, s.progressDotActive]} />
              <View style={[s.progressDot, s.progressDotActive]} />
              <View style={[s.progressDot, s.progressDotActive]} />
            </View>
            <Text style={s.stepLabel}>STEP 3 OF 3 • STRENGTH (SKIPPABLE)</Text>
            <Text style={ui.title}>Recent best sets</Text>
            <Text style={s.subtitle}>
              Enter a set you have actually done (1 to 10 reps). We calculate your estimated 1RM automatically.
            </Text>
          </View>

          <View style={s.warningBox}>
            <Ionicons name="warning-outline" size={18} color="#FFD54F" />
            <Text style={s.warningText}>
              Never test a one-rep max just for this app. Use a recent controlled working set you already know.
            </Text>
          </View>

          {LIFTS.map(({ key, label }) => {
            const entry = lifts[key];
            const w = Number(entry.weight);
            const r = Number(entry.reps);
            const showE1rm = !entry.skipped && Number.isFinite(w) && w > 0 && Number.isInteger(r) && r >= 1 && r <= 10;
            const e1rm = showE1rm ? estimateOneRepMax(w, r) : 0;

            return (
              <View key={key} style={s.card}>
                <View style={s.liftHeader}>
                  <View>
                    <Text style={s.liftTitle}>{label}</Text>
                    {showE1rm && (
                      <Text style={s.e1rmText}>
                        Estimated 1RM: {e1rm} {draft.unit}
                      </Text>
                    )}
                  </View>

                  <Pressable
                    style={s.skipToggle}
                    onPress={() =>
                      updateLift(key, {
                        skipped: !entry.skipped,
                        weight: '',
                        reps: '',
                      })
                    }
                  >
                    <Ionicons
                      name={entry.skipped ? 'checkbox' : 'square-outline'}
                      size={18}
                      color={entry.skipped ? colors.volt : colors.textSecondary}
                    />
                    <Text style={s.skipToggleText}>I don't do this lift</Text>
                  </Pressable>
                </View>

                {!entry.skipped && (
                  <View style={s.row}>
                    <View style={[s.field, s.flex1]}>
                      <Text style={ui.label}>Weight ({draft.unit})</Text>
                      <TextInput
                        style={ui.input}
                        placeholder="0"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="decimal-pad"
                        value={entry.weight}
                        onChangeText={(t) => updateLift(key, { weight: t })}
                      />
                    </View>
                    <View style={[s.field, s.flex1]}>
                      <Text style={ui.label}>Reps (1–10)</Text>
                      <TextInput
                        style={ui.input}
                        placeholder="1–10"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="number-pad"
                        maxLength={2}
                        value={entry.reps}
                        onChangeText={(t) => updateLift(key, { reps: t.replace(/[^0-9]/g, '') })}
                      />
                    </View>
                  </View>
                )}
              </View>
            );
          })}

          {!!error && (
            <View style={s.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          <View style={s.actions}>
            <Pressable
              style={[ui.button, loading && s.off]}
              disabled={loading}
              onPress={() => finish(false)}
            >
              <Text style={ui.buttonText}>{loading ? 'Saving...' : 'Finish setup'}</Text>
              <Ionicons name="checkmark" size={18} color={colors.black} />
            </Pressable>

            <Pressable
              style={[ui.buttonSecondary, loading && s.off]}
              disabled={loading}
              onPress={() => finish(true)}
            >
              <Text style={ui.buttonSecondaryText}>Skip & go to app</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}