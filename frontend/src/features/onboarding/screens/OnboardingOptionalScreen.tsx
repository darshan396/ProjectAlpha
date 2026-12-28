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
import type { ExperienceLevel, MainGoal } from '../types';
import s from '../Onboarding.styles';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingOptional'>;

const EXPERIENCE_OPTIONS: { key: ExperienceLevel; label: string }[] = [
  { key: 'under_6m', label: 'Under 6 months' },
  { key: '6_12m', label: '6–12 months' },
  { key: '1_2y', label: '1–2 years' },
  { key: 'over_2y', label: 'Over 2 years' },
];

const GOAL_OPTIONS: { key: MainGoal; label: string }[] = [
  { key: 'strength', label: 'Strength' },
  { key: 'hypertrophy', label: 'Hypertrophy' },
  { key: 'fat_loss', label: 'Fat loss' },
  { key: 'general_fitness', label: 'General fitness' },
];

export default function OnboardingOptionalScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { draft } = route.params;

  const [height, setHeight] = useState(draft.height);
  const [experience, setExperience] = useState<ExperienceLevel | null>(draft.experience);
  const [goal, setGoal] = useState<MainGoal | null>(draft.goal);
  const [country, setCountry] = useState(draft.country);
  const [region, setRegion] = useState(draft.region);

  const next = (skip = false) => {
    navigation.navigate('OnboardingStrength', {
      draft: {
        ...draft,
        height: skip ? '' : height,
        experience: skip ? null : experience,
        goal: skip ? null : goal,
        country: skip ? '' : country.trim(),
        region: skip ? '' : region.trim(),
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
              <View style={[s.progressDot, s.progressDotActive]} />
              <View style={s.progressDot} />
            </View>
            <Text style={s.stepLabel}>STEP 2 OF 3 • OPTIONAL</Text>
            <Text style={ui.title}>Personalize further</Text>
            <Text style={s.subtitle}>
              All fields here are optional and power your local leaderboards and training insights.
            </Text>
          </View>

          <View style={s.card}>
            <View style={s.field}>
              <Text style={ui.label}>Height ({draft.unit === 'kg' ? 'cm' : 'in'})</Text>
              <TextInput
                style={ui.input}
                placeholder={draft.unit === 'kg' ? '178' : '70'}
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                value={height}
                onChangeText={setHeight}
              />
            </View>

            <View style={s.field}>
              <Text style={ui.label}>How long have you been training?</Text>
              <View style={s.chipRow}>
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    style={[s.chip, experience === opt.key && s.chipActive]}
                    onPress={() => setExperience(experience === opt.key ? null : opt.key)}
                  >
                    <Text style={[s.chipText, experience === opt.key && s.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={s.field}>
              <Text style={ui.label}>Main goal</Text>
              <View style={s.chipRow}>
                {GOAL_OPTIONS.map((opt) => (
                  <Pressable
                    key={opt.key}
                    style={[s.chip, goal === opt.key && s.chipActive]}
                    onPress={() => setGoal(goal === opt.key ? null : opt.key)}
                  >
                    <Text style={[s.chipText, goal === opt.key && s.chipTextActive]}>
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={s.row}>
              <View style={[s.field, s.flex1]}>
                <Text style={ui.label}>Country</Text>
                <TextInput
                  style={ui.input}
                  placeholder="India"
                  placeholderTextColor={colors.textMuted}
                  value={country}
                  onChangeText={setCountry}
                />
              </View>
              <View style={[s.field, s.flex1]}>
                <Text style={ui.label}>Region / State</Text>
                <TextInput
                  style={ui.input}
                  placeholder="Delhi"
                  placeholderTextColor={colors.textMuted}
                  value={region}
                  onChangeText={setRegion}
                />
              </View>
            </View>

            <View style={s.actions}>
              <Pressable style={ui.button} onPress={() => next(false)}>
                <Text style={ui.buttonText}>Continue</Text>
                <Ionicons name="arrow-forward" size={18} color={colors.black} />
              </Pressable>

              <Pressable style={ui.buttonSecondary} onPress={() => next(true)}>
                <Text style={ui.buttonSecondaryText}>Skip for now</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}