import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainTabs from './MainTabs';
import ReceiptScreen from '../features/workout/screens/ReceiptScreen';
import { colors } from '../theme/colors';
import type { AppStackParams } from './types';

const Stack = createNativeStackNavigator<AppStackParams>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: { backgroundColor: colors.bg },
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="Receipt"
        component={ReceiptScreen}
        options={{ presentation: 'modal', title: 'Workout receipt' }}
      />
    </Stack.Navigator>
  );
}
