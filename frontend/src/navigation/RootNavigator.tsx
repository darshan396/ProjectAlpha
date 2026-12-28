import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { useSession } from '../store/session';
import { colors } from '../theme/colors';
import AppNavigator from './AppNavigator';
import AuthStack from './AuthStack';
import OnboardingStack from './OnboardingStack';

const voltTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.volt,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.danger,
  },
};

export default function RootNavigator() {
  const name = useSession((s) => s.name);
  const onboardingCompleted = useSession((s) => s.onboardingCompleted);
  const hasHydrated = useSession((s) => s.hasHydrated);

  console.log('session', { name, onboardingCompleted, hasHydrated }); // temporary

  if (!hasHydrated) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.bg,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.volt} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={voltTheme}>
      {!name ? (
        <AuthStack />
      ) : !onboardingCompleted ? (
        <OnboardingStack />
      ) : (
        <AppNavigator />
      )}
    </NavigationContainer>
  );
}