import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import type { Scope } from '../types';

const SCOPES: readonly Scope[] = ['Gym', 'City', 'Global'];

export default function ScopeTabs({
  value,
  onChange,
}: {
  value: Scope;
  onChange: (s: Scope) => void;
}) {
  return (
    <View style={styles.track}>
      {SCOPES.map((scope) => {
        const active = scope === value;
        return (
          <Pressable
            key={scope}
            style={[styles.tab, active && styles.tabActive]}
            onPress={() => onChange(scope)}
          >
            <Text style={[styles.label, active && styles.labelActive]}>{scope}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.volt,
  },
  label: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  labelActive: { color: colors.black, fontWeight: '800' },
});
