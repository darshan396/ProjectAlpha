import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { formatDate, formatWeight } from '../../../utils/format';
import type { Receipt } from '../../workout/types';
import type { Post } from '../types';

export default function ActivitiesTab({
  history,
  fallbackPosts,
  onSelectReceipt,
  onSelectPost,
}: {
  history: Receipt[];
  fallbackPosts: Post[];
  onSelectReceipt: (r: Receipt) => void;
  onSelectPost: (p: Post) => void;
}) {
  const unit = usePreferences((s) => s.unit);

  if (!history.length && !fallbackPosts.length) {
    return (
      <View style={[ui.card, styles.empty]}>
        <Ionicons name="barbell-outline" size={28} color={colors.textMuted} />
        <Text style={ui.body}>Finish a workout to see it here.</Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {history.map((r, idx) => (
        <Pressable
          key={r.id ?? `${r.date}-${idx}`}
          style={ui.card}
          onPress={() => onSelectReceipt(r)}
        >
          <View style={ui.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={ui.h2}>{r.title ?? 'Completed workout'}</Text>
              <Text style={ui.body}>
                {formatDate(r.date)} · {r.sets} sets · {formatWeight(r.volumeKg, unit)}
              </Text>
              <Text style={styles.xp}>+{r.xp} XP</Text>
            </View>
            <Ionicons name="receipt-outline" size={18} color={colors.volt} />
          </View>
        </Pressable>
      ))}

      {fallbackPosts.map((p) => (
        <Pressable key={p.id} style={ui.card} onPress={() => onSelectPost(p)}>
          <View style={ui.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={ui.h2}>{p.title}</Text>
              <Text style={ui.body}>{p.detail}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  xp: { color: colors.volt, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 28 },
});
