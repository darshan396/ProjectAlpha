import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../../theme/colors';
import { FONT_WEIGHT } from '../../../theme/typography';

export function LeaderboardScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.center}>
        <Text style={styles.title}>Leaderboard</Text>
        <Text style={styles.sub}>Pending build</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
  },
  sub: {
    fontSize: 13,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textMuted,
  },
});