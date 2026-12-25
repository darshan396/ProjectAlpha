import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../../theme/colors';
import { radius } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

export default function PhotosTab({ photos }: { photos: string[] }) {
  if (!photos.length) {
    return (
      <View style={[ui.card, styles.empty]}>
        <Ionicons name="images-outline" size={28} color={colors.textMuted} />
        <Text style={ui.body}>No progress photos yet.</Text>
      </View>
    );
  }
  return (
    <View style={ui.wrap}>
      {photos.map((uri) => (
        <Image key={uri} source={{ uri }} style={styles.photo} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: 28 },
  photo: { width: 104, height: 104, borderRadius: radius.sm },
});
