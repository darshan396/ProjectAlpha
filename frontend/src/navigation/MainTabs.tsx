import React, { useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import WorkoutTrackerScreen from '../features/workout/screens/WorkoutTrackerScreen';
import LeaderboardScreen from '../features/leaderboard/screens/LeaderboardScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import { colors } from '../theme/colors';
import type { TabParams } from './types';

interface TabConfig {
  name: keyof TabParams;
  label: string;
  activeIcon: React.ComponentProps<typeof Ionicons>['name'];
  inactiveIcon: React.ComponentProps<typeof Ionicons>['name'];
}

const TABS: readonly TabConfig[] = [
  {
    name: 'Workout',
    label: 'Workout',
    activeIcon: 'barbell',
    inactiveIcon: 'barbell-outline',
  },
  {
    name: 'Leaderboard',
    label: 'Leaderboard',
    activeIcon: 'trophy',
    inactiveIcon: 'trophy-outline',
  },
  {
    name: 'Profile',
    label: 'Profile',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
];

export default function MainTabs() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const safeBottom = Platform.OS === 'android' ? Math.min(insets.bottom, 24) : insets.bottom;
  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [activeIndex, setActiveIndex] = useState(0);

  const tabWidth = width / TABS.length;
  const indicatorTranslateX = scrollX.interpolate({
    inputRange: [0, width, width * 2],
    outputRange: [0, tabWidth, tabWidth * 2],
    extrapolate: 'clamp',
  });

  const handleTabPress = (index: number) => {
    setActiveIndex(index);
    scrollRef.current?.scrollTo({ x: index * width, animated: true });
  };

  const handleScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const nextIndex = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, width));
    const clamped = Math.max(0, Math.min(TABS.length - 1, nextIndex));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  };

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        decelerationRate="fast"
        bounces={false}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false },
        )}
        onMomentumScrollEnd={handleScrollEnd}
        style={styles.pager}
      >
        <View style={[styles.page, { width }]}>
          <WorkoutTrackerScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <LeaderboardScreen />
        </View>
        <View style={[styles.page, { width }]}>
          <ProfileScreen />
        </View>
      </Animated.ScrollView>

      <View
        style={[
          styles.tabBar,
          {
            height: 60 + Math.max(8, safeBottom),
            paddingBottom: Math.max(8, safeBottom),
          },
        ]}
      >
        <Animated.View
          style={[
            styles.indicator,
            {
              width: tabWidth,
              transform: [{ translateX: indicatorTranslateX }],
            },
          ]}
        >
          <View style={styles.indicatorPill} />
        </Animated.View>

        {TABS.map((tab, index) => {
          const focused = index === activeIndex;
          const color = focused ? colors.volt : colors.textMuted;
          return (
            <Pressable
              key={tab.name}
              style={styles.tabBtn}
              onPress={() => handleTabPress(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
            >
              <Ionicons
                name={focused ? tab.activeIcon : tab.inactiveIcon}
                size={22}
                color={color}
              />
              <Text style={[styles.tabLabel, { color }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
  },
  indicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 3,
    alignItems: 'center',
  },
  indicatorPill: {
    width: 34,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.volt,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
});
