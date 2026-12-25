import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePreferences } from '../../../store/preferences';
import { colors } from '../../../theme/colors';
import { ui } from '../../../theme/typography';
import { formatDuration, formatWeight } from '../../../utils/format';
import type { Receipt } from '../types';

export default function SummaryCard({
  data,
  elapsedSec,
}: {
  data: Receipt;
  elapsedSec?: number;
}) {
  const unit = usePreferences((s) => s.unit);
  const seconds = elapsedSec ?? data.durationSec ?? 0;

  const stats: Array<{
    label: string;
    value: string;
    icon: React.ComponentProps<typeof Ionicons>['name'];
    color: string;
  }> = [
    { label: 'Sets', value: String(data.sets), icon: 'checkmark-done', color: colors.volt },
    { label: 'Volume', value: formatWeight(data.volumeKg, unit), icon: 'barbell', color: colors.cyan },
    { label: 'XP', value: `+${data.xp}`, icon: 'flash', color: colors.warning },
  ];

  if (seconds > 0 || elapsedSec !== undefined) {
    stats.unshift({
      label: 'Time',
      value: formatDuration(seconds),
      icon: 'time-outline',
      color: colors.text,
    });
  }

  return (
    <View style={[ui.card, styles.card]}>
      {stats.map((item) => (
        <View key={item.label} style={styles.cell}>
          <Ionicons name={item.icon} size={15} color={item.color} />
          <Text style={[styles.value, { color: item.color }]} numberOfLines={1}>
            {item.value}
          </Text>
          <Text style={ui.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  cell: { flex: 1, alignItems: 'center', gap: 4 },
  value: { fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
