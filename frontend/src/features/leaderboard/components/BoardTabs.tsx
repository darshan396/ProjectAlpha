import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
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
  const [innerWidth, setInnerWidth] = useState(0);
  const slideAnim = useRef(new Animated.Value(value === 'strength' ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: value === 'strength' ? 1 : 0,
      duration: 160,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [value, slideAnim]);

  const pillWidth = innerWidth > 0 ? innerWidth / 2 : 0;
  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pillWidth],
  });

  return (
    <View
      style={styles.wrap}
      onLayout={(e) => setInnerWidth(Math.max(0, e.nativeEvent.layout.width - 6))}
    >
      {pillWidth > 0 && (
        <Animated.View
          style={[
            styles.activePill,
            {
              width: pillWidth,
              transform: [{ translateX }],
            },
          ]}
        />
      )}

      {(['xp', 'strength'] as BoardType[]).map((item) => {
        const active = value === item;
        return (
          <Pressable
            key={item}
            style={styles.tab}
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
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    backgroundColor: colors.volt,
    borderRadius: radius.xs,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: radius.xs,
    alignItems: 'center',
    zIndex: 1,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  labelActive: {
    color: colors.black,
    fontWeight: '800',
  },
});
