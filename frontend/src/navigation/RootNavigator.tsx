import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { useSession } from '../store/session';
import { colors } from '../theme/colors';
import AuthStack from './AuthStack';
import AppNavigator from './AppNavigator';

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
  const hasHydrated = useSession((s) => s.hasHydrated);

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
      {name ? <AppNavigator /> : <AuthStack />}
    </NavigationContainer>
  );
}
