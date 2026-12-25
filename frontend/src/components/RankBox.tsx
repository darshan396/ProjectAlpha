import React from 'react';
import { Text, View } from 'react-native';
import { getTierProgress, withAlpha } from '../constants/tiers';
import { ui } from '../theme/typography';
export default function RankBox({ xp }: { xp: number }) {
  const { tier, stage } = getTierProgress(xp);
  return (
    <View style={[ui.chip, { borderColor: tier.color, backgroundColor: withAlpha(tier.color, 0.14) }]}>
      <Text style={{ color: tier.color, fontWeight: '700' }}>{stage.name}</Text>
    </View>
  );
}
