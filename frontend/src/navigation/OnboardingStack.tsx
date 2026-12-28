import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingOptionalScreen from '../features/onboarding/screens/OnboardingOptionalScreen';
import OnboardingProfileScreen from '../features/onboarding/screens/OnboardingProfileScreen';
import OnboardingStrengthScreen from '../features/onboarding/screens/OnboardingStrengthScreen';
import type { OnboardingDraft } from '../features/onboarding/types';

export type OnboardingStackParamList = {
  OnboardingProfile: undefined;
  OnboardingStrength: { draft: OnboardingDraft };
  OnboardingOptional: { draft: OnboardingDraft };
};

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export default function OnboardingStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="OnboardingProfile" component={OnboardingProfileScreen} />
      <Stack.Screen name="OnboardingStrength" component={OnboardingStrengthScreen} />
      <Stack.Screen name="OnboardingOptional" component={OnboardingOptionalScreen} />
    </Stack.Navigator>
  );
}