import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import FeedTab from './FeedTab';
import type { Post } from '../types';

export default function ReviewsTab({
  posts,
  onSelect,
  onAdd,
}: {
  posts: Post[];
  onSelect: (p: Post) => void;
  onAdd: (gym: string, detail: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [gym, setGym] = useState('');
  const [detail, setDetail] = useState('');

  const submit = () => {
    if (!gym.trim() || !detail.trim()) return;
    onAdd(gym, detail);
    setGym('');
    setDetail('');
    setAdding(false);
  };

  return (
    <View style={styles.wrap}>
      {adding ? (
        <View style={ui.card}>
          <Text style={ui.h2}>Add gym review</Text>
          <TextInput
            style={ui.input}
            placeholder="Gym name"
            placeholderTextColor={colors.textMuted}
            value={gym}
            onChangeText={setGym}
          />
          <TextInput
            style={ui.input}
            placeholder="Equipment, crowd, vibe..."
            placeholderTextColor={colors.textMuted}
            value={detail}
            onChangeText={setDetail}
            multiline
          />
          <View style={styles.actions}>
            <Pressable
              style={[ui.buttonSecondary, { flex: 1 }]}
              onPress={() => setAdding(false)}
            >
              <Text style={ui.buttonSecondaryText}>Cancel</Text>
            </Pressable>
            <Pressable style={[ui.button, { flex: 1 }]} onPress={submit}>
              <Text style={ui.buttonText}>Save</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable style={ui.buttonSecondary} onPress={() => setAdding(true)}>
          <Ionicons name="create-outline" size={16} color={colors.volt} />
          <Text style={ui.buttonSecondaryText}>Write review</Text>
        </Pressable>
      )}

      <FeedTab
        posts={posts}
        onSelect={onSelect}
        empty="No reviews yet."
        icon="star-outline"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
