import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../../store/session';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { getLeaderboard } from '../api';
import AthleteRow from '../components/AthleteRow';
import BoardTabs from '../components/BoardTabs';
import ScopeTabs from '../components/ScopeTabs';
import StickyUserBar from '../components/StickyUserBar';
import YourRankCard from '../components/YourRankCard';
import type { Athlete, BoardType, Ranked, Scope } from '../types';
import s from './LeaderboardScreen.styles';

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { name, xp } = useSession();
  const [board, setBoard] = useState<BoardType>('xp');
  const [scope, setScope] = useState<Scope>('Gym');
  const [others, setOthers] = useState<Athlete[]>([]);
  const [total, setTotal] = useState<number>();
  const [error, setError] = useState('');

  const slideX = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const switchBoard = (next: BoardType) => {
    if (next === board) return;
    const direction = next === 'strength' ? 1 : -1;
    slideX.setValue(direction * 32);
    fade.setValue(0.35);
    setBoard(next);
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: 170,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fade, {
        toValue: 1,
        duration: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  useEffect(() => {
    let live = true;
    setError('');
    getLeaderboard(scope, board)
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
  }, [scope, board]);

  const fromServer = others.some((a) => a.rank !== undefined);
  const ranked = (
    fromServer
      ? others
      : [...others, { id: 'you', name: name ?? 'You', xp, strengthScore: 0, isYou: true }]
          .sort((a, b) =>
            board === 'strength'
              ? (b.strengthScore ?? 0) - (a.strengthScore ?? 0)
              : b.xp - a.xp,
          )
          .map((a, i) => ({ ...a, rank: i + 1 }))
  ) as Ranked[];

  const index = ranked.findIndex((a) => a.isYou);
  const you = ranked[index];

  return (
    <View style={ui.screen}>
      <View style={[s.content, { paddingTop: Math.max(20, insets.top + 12), paddingBottom: 0 }]}>
        <View style={s.header}>
          <Text style={ui.title}>Leaderboard</Text>
          <BoardTabs value={board} onChange={switchBoard} />
          <ScopeTabs value={scope} onChange={setScope} />
          {!!error && <Text style={[ui.body, { color: colors.danger }]}>{error}</Text>}
        </View>
      </View>

      <Animated.View
        style={{
          flex: 1,
          opacity: fade,
          transform: [{ translateX: slideX }],
        }}
      >
        <FlatList
          data={ranked}
          keyExtractor={(a) => a.id}
          contentContainerStyle={[s.content, { paddingTop: 4 }]}
          ListHeaderComponent={
            you ? (
              <YourRankCard
                you={you}
                above={ranked[index - 1]}
                scope={scope}
                total={total ?? ranked.length}
                board={board}
              />
            ) : null
          }
          renderItem={({ item }) => <AthleteRow athlete={item} board={board} />}
        />
      </Animated.View>

      {you && <StickyUserBar you={you} board={board} />}
    </View>
  );
}
