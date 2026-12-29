import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import type { BoardType } from '../types';

export default function BoardTabs({
  value,
  onChange,
}: {
  value: BoardType;
  onChange: (next: BoardType) => void;
}) {
  return (
    <View style={styles.wrap}>
      {(['xp', 'strength'] as BoardType[]).map((item) => {
        const active = value === item;
        return (
          <Pressable
            key={item}
            style={[styles.tab, active && styles.tabActive]}
            onPress={() => onChange(item)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {item === 'xp' ? 'XP Rank' : 'Strength'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 3,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.xs,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.volt,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  labelActive: {
    color: colors.black,
  },
});