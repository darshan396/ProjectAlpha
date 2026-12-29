import React, { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { getLeaderboard } from '../api';
import AthleteRow from '../components/AthleteRow';
import ScopeTabs from '../components/ScopeTabs';
import StickyUserBar from '../components/StickyUserBar';
import YourRankCard from '../components/YourRankCard';
import type { Athlete, Ranked, Scope } from '../types';
import s from './LeaderboardScreen.styles';

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { name, xp } = useSession();
  const [scope, setScope] = useState<Scope>('Gym');
  const [others, setOthers] = useState<Athlete[]>([]);
  const [total, setTotal] = useState<number>();
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setError('');
    getLeaderboard(scope)
      .then((d) => {
        if (!live) return;
        setOthers(d.athletes);
        setTotal(d.total);
      })
      .catch((e) => {
        if (live) setError((e as Error).message);
      });
    return () => {
      live = false;
    };
  }, [scope]);

  // The server sends each rank. Mock rows have none, so those are ranked here.
  const fromServer = others.some((a) => a.rank !== undefined);
  const ranked = (
    fromServer
      ? others
      : [...others, { id: 'you', name: name ?? 'You', xp, isYou: true }]
          .sort((a, b) => b.xp - a.xp)
          .map((a, i) => ({ ...a, rank: i + 1 }))
  ) as Ranked[];

  const index = ranked.findIndex((a) => a.isYou);
  const you = ranked[index];

  return (
    <View style={ui.screen}>
      <FlatList
        data={ranked}
        keyExtractor={(a) => a.id}
        contentContainerStyle={[s.content, { paddingTop: Math.max(20, insets.top + 12) }]}
        ListHeaderComponent={
          <View style={s.header}>
            <Text style={ui.title}>Leaderboard</Text>
            <ScopeTabs value={scope} onChange={setScope} />
            {!!error && <Text style={[ui.body, { color: colors.danger }]}>{error}</Text>}
            {you && (
              <YourRankCard
                you={you}
                above={ranked[index - 1]}
                scope={scope}
                total={total ?? ranked.length}
              />
            )}
          </View>
        }
        renderItem={({ item }) => <AthleteRow athlete={item} />}
      />
      {you && <StickyUserBar you={you} />}
    </View>
  );
}