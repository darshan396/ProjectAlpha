import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import type { Post } from '../types';

export default function FeedTab({
  posts,
  onSelect,
  empty = 'No posts yet.',
  icon = 'document-text-outline',
}: {
  posts: Post[];
  onSelect: (p: Post) => void;
  empty?: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
}) {
  if (!posts.length) {
    return (
      <View style={[ui.card, styles.empty]}>
        <Ionicons name={icon} size={28} color={colors.textMuted} />
        <Text style={ui.body}>{empty}</Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {posts.map((p) => (
        <Pressable key={p.id} style={ui.card} onPress={() => onSelect(p)}>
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
  empty: { alignItems: 'center', paddingVertical: 28 },
});
