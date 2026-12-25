import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import AthleteRow from './AthleteRow';
import type { Ranked } from '../types';

export default function StickyUserBar({ you }: { you: Ranked }) {
  return (
    <View style={styles.wrap}>
      <AthleteRow athlete={you} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.obsidian,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
