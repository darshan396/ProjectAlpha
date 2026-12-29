import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';

const ALPHA_ROWS: readonly (readonly string[])[] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUM_ROWS: readonly (readonly string[])[] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', '(', ')', '&', '@', '+', '=', '.'],
  ['·', ',', '?', '!', "'", '#'],
];

export default function CustomKeyboard({
  visible,
  actionLabel = 'Done',
  initialShift = false,
  onKeyPress,
  onBackspace,
  onAction,
  onDismiss,
}: {
  visible: boolean;
  actionLabel?: string;
  initialShift?: boolean;
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onAction: () => void;
  onDismiss: () => void;
}) {
  const insets = useSafeAreaInsets();
  const safeBottom = Platform.OS === 'android' ? Math.min(insets.bottom, 24) : insets.bottom;
  const [numeric, setNumeric] = useState(false);
  const [shifted, setShifted] = useState(initialShift);
  const [rendered, setRendered] = useState(visible);
  const slideAnim = useRef(new Animated.Value(visible ? 0 : 1)).current;

  useEffect(() => {
    setShifted(initialShift);
  }, [initialShift, visible]);

  useEffect(() => {
    if (visible) {
      setRendered(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 210,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 1,
        duration: 180,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setRendered(false);
      });
    }
  }, [visible, slideAnim]);

  if (!rendered) return null;

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 290],
  });

  const pressChar = (key: string) => {
    const out = !numeric && shifted ? key.toUpperCase() : key;
    onKeyPress(out);
    if (!numeric && shifted) setShifted(false);
  };

  const rows = numeric ? NUM_ROWS : ALPHA_ROWS;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          paddingBottom: Math.max(10, safeBottom + 4),
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.toolbar}>
        <View style={styles.handle} />
        <Pressable
          style={styles.hideBtn}
          onPress={onDismiss}
          hitSlop={8}
          accessibilityLabel="Hide keyboard"
        >
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>

      <View style={styles.rowsWrap}>
        <View style={styles.row}>
          {rows[0].map((k) => (
            <Pressable
              key={k}
              style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
              onPress={() => pressChar(k)}
            >
              <Text style={styles.keyText}>{!numeric && shifted ? k.toUpperCase() : k}</Text>
            </Pressable>
          ))}
        </View>

        <View style={[styles.row, !numeric && styles.middleRowPad]}>
          {rows[1].map((k) => (
            <Pressable
              key={k}
              style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
              onPress={() => pressChar(k)}
            >
              <Text style={styles.keyText}>{!numeric && shifted ? k.toUpperCase() : k}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [
              styles.key,
              styles.modKey,
              !numeric && shifted && styles.modKeyActive,
              pressed && styles.keyPressed,
            ]}
            onPress={() => {
              if (numeric) {
                setNumeric(false);
              } else {
                setShifted((prev) => !prev);
              }
            }}
          >
            {numeric ? (
              <Text style={styles.modText}>ABC</Text>
            ) : (
              <Ionicons
                name={shifted ? 'arrow-up' : 'arrow-up-outline'}
                size={18}
                color={shifted ? colors.black : colors.text}
              />
            )}
          </Pressable>

          {rows[2].map((k) => (
            <Pressable
              key={k}
              style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
              onPress={() => pressChar(k)}
            >
              <Text style={styles.keyText}>{!numeric && shifted ? k.toUpperCase() : k}</Text>
            </Pressable>
          ))}

          <Pressable
            style={({ pressed }) => [styles.key, styles.modKey, pressed && styles.keyPressed]}
            onPress={onBackspace}
            accessibilityLabel="Backspace"
          >
            <Ionicons name="backspace-outline" size={19} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.row}>
          <Pressable
            style={({ pressed }) => [styles.key, styles.modeSwitchKey, pressed && styles.keyPressed]}
            onPress={() => setNumeric((prev) => !prev)}
          >
            <Text style={styles.modText}>{numeric ? 'ABC' : '123'}</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.key, styles.symbolKey, pressed && styles.keyPressed]}
            onPress={() => onKeyPress('·')}
          >
            <Text style={styles.keyText}>·</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.key, styles.spaceKey, pressed && styles.keyPressed]}
            onPress={() => onKeyPress(' ')}
          >
            <Text style={styles.spaceText}>space</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionKey, pressed && styles.actionPressed]}
            onPress={onAction}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.obsidian,
    borderTopWidth: 1,
    borderTopColor: colors.borderBright,
    paddingHorizontal: 5,
    paddingTop: 6,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    height: 22,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderBright,
  },
  hideBtn: {
    position: 'absolute',
    right: 6,
    width: 28,
    height: 24,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowsWrap: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  middleRowPad: {
    paddingHorizontal: 14,
  },
  key: {
    flex: 1,
    height: 42,
    borderRadius: 7,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPressed: {
    backgroundColor: colors.borderBright,
    transform: [{ scale: 0.96 }],
  },
  keyText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
  },
  modKey: {
    flex: 1.45,
    backgroundColor: colors.surfaceAlt,
  },
  modKeyActive: {
    backgroundColor: colors.volt,
    borderColor: colors.volt,
  },
  modText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  modeSwitchKey: {
    flex: 1.35,
    backgroundColor: colors.surfaceAlt,
  },
  symbolKey: {
    flex: 0.9,
    backgroundColor: colors.surfaceAlt,
  },
  spaceKey: {
    flex: 4.1,
    backgroundColor: colors.surface,
  },
  spaceText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  actionKey: {
    flex: 1.95,
    height: 42,
    borderRadius: 7,
    backgroundColor: colors.volt,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  actionPressed: {
    opacity: 0.85,
  },
  actionText: {
    color: colors.black,
    fontSize: 13,
    fontWeight: '800',
  },
});
