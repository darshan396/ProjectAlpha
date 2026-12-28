import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppStackParams } from '../../../navigation/types';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { useWorkout } from '../../workout/store';
import { getProfile } from '../api';
import ActivitiesTab from '../components/ActivitiesTab';
import DetailSheet from '../components/DetailSheet';
import FeedTab from '../components/FeedTab';
import IdentityCard from '../components/IdentityCard';
import NutritionCard from '../components/NutritionCard';
import PhotosTab from '../components/PhotosTab';
import ReviewsTab from '../components/ReviewsTab';
import StatsBento from '../components/StatsBento';
import TierCard from '../components/TierCard';
import TierSheet from '../components/TierSheet';
import { useProfileStore } from '../store';
import type { Post, UserProfile } from '../types';
import s from './ProfileScreen.styles';

const TABS = ['Feed', 'Photos', 'Reviews', 'Activities'] as const;

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const nav = useNavigation<NativeStackNavigationProp<AppStackParams>>();
  const { name, xp: sessionXp, signOut } = useSession();
  const history = useWorkout((st) => st.history);
  const {
    nutrition,
    feed,
    reviews,
    activities,
    photos,
    baseStreak,
    baseWorkouts,
    basePrs,
    addMeal,
    resetNutrition,
    addReview,
  } = useProfileStore();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Feed');
  const [item, setItem] = useState<Post | null>(null);
  const [tierOpen, setTierOpen] = useState(false);

  const loadProfile = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      setError(null);
      const data = await getProfile();
      setProfile(data);
    } catch (e) {
      setError((e as Error).message || 'Could not load profile.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const xp = profile?.xp ?? sessionXp;
  const displayName = profile?.display_name ?? name ?? 'Athlete';

  const totalPrs = useMemo(
    () => basePrs + history.reduce((sum, w) => sum + (w.prs?.length ?? 0), 0),
    [basePrs, history],
  );

  const combinedFeed = useMemo<Post[]>(() => {
    const workoutPosts: Post[] = history.slice(0, 10).map((w, i) => ({
      id: w.id ?? `hw-${i}`,
      title: w.title ?? 'Workout completed',
      detail: `${w.sets} sets logged · +${w.xp} XP${w.prs?.length ? ` · ${w.prs.length} PR` : ''}`,
    }));
    return [...workoutPosts, ...feed];
  }, [history, feed]);

  return (
    <ScrollView
      style={ui.screen}
      contentContainerStyle={[s.content, { paddingTop: Math.max(20, insets.top + 12) }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => loadProfile(true)}
          tintColor={colors.volt}
        />
      }
    >
      <Text style={ui.title}>Profile</Text>

      {!!error && (
        <Text style={{ color: colors.danger, fontSize: 13 }}>{error}</Text>
      )}

      <IdentityCard
        name={displayName}
        handle={profile?.handle}
        bio={profile?.bio}
        avatarUrl={profile?.avatar_url}
        age={profile?.age}
        country={profile?.country}
        region={profile?.region}
        bodyWeightKg={profile?.body_weight_kg}
        xp={xp}
        rank={profile?.rank}
        strengthTier={profile?.strength_tier}
        onSignOut={signOut}
      />

      <TierCard
        xp={xp}
        rankTitle={profile?.rank?.title}
        strengthTier={profile?.strength_tier}
        onPress={() => setTierOpen(true)}
      />

      <StatsBento
        items={[
          { label: 'Day streak', value: baseStreak + (history.length > 0 ? 1 : 0), icon: 'flame', color: colors.warning },
          { label: 'Workouts', value: baseWorkouts + history.length, icon: 'barbell', color: colors.volt },
          { label: 'PRs', value: totalPrs, icon: 'star', color: colors.gold },
        ]}
      />

      <NutritionCard n={nutrition} onAddMeal={addMeal} onReset={resetNutrition} />

      <View style={s.tabBar}>
        {TABS.map((t) => {
          const active = t === tab;
          return (
            <Pressable
              key={t}
              style={[s.tabItem, active && s.tabItemActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[s.tabLabel, active && s.tabLabelActive]}>{t}</Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'Feed' && <FeedTab posts={combinedFeed} onSelect={setItem} />}
      {tab === 'Photos' && <PhotosTab photos={photos} />}
      {tab === 'Reviews' && (
        <ReviewsTab posts={reviews} onSelect={setItem} onAdd={addReview} />
      )}
      {tab === 'Activities' && (
        <ActivitiesTab
          history={history}
          fallbackPosts={activities}
          onSelectReceipt={(receipt) => nav.navigate('Receipt', { receipt })}
          onSelectPost={setItem}
        />
      )}

      <DetailSheet item={item} onClose={() => setItem(null)} />
      <TierSheet visible={tierOpen} xp={xp} onClose={() => setTierOpen(false)} />
    </ScrollView>
  );
}