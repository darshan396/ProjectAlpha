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
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import type { StrengthStandard, WeightUnit } from '../types';
import s from '../Onboarding.styles';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingProfile'>;

const DOB_REGEX = /^(\d{2})-(\d{2})-(\d{4})$/;
const DAYS = [1, 2, 3, 4, 5, 6, 7];

// Adds the dashes while typing: 03091999 -> 03-09-1999
function formatDob(text: string): string {
  const d = text.replace(/\D/g, '').slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('-');
}

// Returns YYYY-MM-DD, or null if it is not a real past date
function toIsoDate(text: string): string | null {
  const match = DOB_REGEX.exec(text);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  const valid =
    Number(yyyy) >= 1900 &&
    date.getDate() === Number(dd) &&
    date.getMonth() === Number(mm) - 1 &&
    date < new Date();
  return valid ? `${yyyy}-${mm}-${dd}` : null;
}

export default function OnboardingProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  const [displayName, setDisplayName] = useState('');
  const [handle, setHandle] = useState('');
  const [dob, setDob] = useState('');
  const [bodyWeight, setBodyWeight] = useState('');
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [standard, setStandard] = useState<StrengthStandard>('men');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [error, setError] = useState('');

  const handleNext = () => {
    const cleanName = displayName.trim();
    const cleanHandle = handle.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    const weightNum = Number(bodyWeight);

    if (cleanName.length < 2) {
      setError('Enter a display name (at least 2 characters).');
      return;
    }
    if (cleanHandle.length < 3) {
      setError('Enter a handle with at least 3 letters, numbers, or underscores.');
      return;
    }
    const isoDob = toIsoDate(dob);
    if (!isoDob) {
      setError('Enter a valid date of birth as DD-MM-YYYY.');
      return;
    }
    if (!Number.isFinite(weightNum) || weightNum <= 20 || weightNum > 400) {
      setError(`Enter a valid body weight in ${unit}.`);
      return;
    }

    setError('');
    navigation.navigate('OnboardingOptional', {
      draft: {
        displayName: cleanName,
        handle: cleanHandle,
        dob: isoDob,
        bodyWeight: String(weightNum),
        unit,
        standard,
        daysPerWeek,
        squat: { weight: '', reps: '', skipped: false },
        bench: { weight: '', reps: '', skipped: false },
        deadlift: { weight: '', reps: '', skipped: false },
        height: '',
        experience: null,
        goal: null,
        country: '',
        region: '',
      },
    });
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
              <View style={s.progressDot} />
              <View style={s.progressDot} />
            </View>
            <Text style={s.stepLabel}>STEP 1 OF 3 • BASICS</Text>
            <Text style={ui.title}>Set up your profile</Text>
            <Text style={s.subtitle}>
              We use these details for strength standards, weight units, and your weekly consistency goal.
            </Text>
          </View>

          <View style={s.card}>
            <View style={s.field}>
              <Text style={ui.label}>What should we call you?</Text>
              <TextInput
                style={ui.input}
                placeholder="Display name"
                placeholderTextColor={colors.textMuted}
                value={displayName}
                onChangeText={(t) => {
                  setDisplayName(t);
                  if (error) setError('');
                }}
              />
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Username handle</Text>
              <View style={s.handleWrap}>
                <Text style={s.handlePrefix}>@</Text>
                <TextInput
                  style={s.handleInput}
                  placeholder="athlete_handle"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={handle}
                  onChangeText={(t) => {
                    setHandle(t.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                    if (error) setError('');
                  }}
                />
              </View>
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Date of birth</Text>
              <TextInput
                style={ui.input}
                placeholder="DD-MM-YYYY"
                placeholderTextColor={colors.textMuted}
                keyboardType="number-pad"
                maxLength={10}
                value={dob}
                onChangeText={(t) => {
                  setDob(formatDob(t));
                  if (error) setError('');
                }}
              />
            </View>

            <View style={s.row}>
              <View style={[s.field, s.flex1]}>
                <Text style={ui.label}>Body weight ({unit})</Text>
                <TextInput
                  style={ui.input}
                  placeholder={unit === 'kg' ? '75' : '165'}
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                  value={bodyWeight}
                  onChangeText={(t) => {
                    setBodyWeight(t);
                    if (error) setError('');
                  }}
                />
              </View>

              <View style={s.field}>
                <Text style={ui.label}>Unit</Text>
                <View style={s.chipRow}>
                  {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                    <Pressable
                      key={u}
                      style={[s.chip, unit === u && s.chipActive]}
                      onPress={() => setUnit(u)}
                    >
                      <Text style={[s.chipText, unit === u && s.chipTextActive]}>
                        {u.toUpperCase()}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Gender</Text>
              <View style={s.chipRow}>
                {([
                  { key: 'men', label: 'Male' },
                  { key: 'women', label: 'Female' },
                ] as const).map((opt) => (
                  <Pressable
                    key={opt.key}
                    style={[s.chip, s.flex1, { alignItems: 'center' }, standard === opt.key && s.chipActive]}
                    onPress={() => setStandard(opt.key)}
                  >
                    <Text style={[s.chipText, standard === opt.key && s.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Training days per week ({daysPerWeek} days)</Text>
              <View style={s.row}>
                {DAYS.map((d) => (
                  <Pressable
                    key={d}
                    style={[s.dayChip, daysPerWeek === d && s.chipActive]}
                    onPress={() => setDaysPerWeek(d)}
                  >
                    <Text style={[s.chipText, daysPerWeek === d && s.chipTextActive]}>{d}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {!!error && (
              <View style={s.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={s.errorText}>{error}</Text>
              </View>
            )}

            <Pressable style={ui.button} onPress={handleNext}>
              <Text style={ui.buttonText}>Continue</Text>
              <Ionicons name="arrow-forward" size={18} color={colors.black} />
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}