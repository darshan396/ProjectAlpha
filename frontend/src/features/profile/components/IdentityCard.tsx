import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RankBox from '../../../components/RankBox';
import TigerBadge from '../../../components/TigerBadge';
import { formatXp, getTierProgress, withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';

export default function IdentityCard({
  name,
  email,
  xp,
  onSignOut,
}: {
  name: string;
  email?: string | null;
  xp: number;
  onSignOut: () => void;
}) {
  const { tier } = getTierProgress(xp);

  const confirmSignOut = () => {
    Alert.alert('Log out?', 'Your workout history and XP stay saved on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: onSignOut },
    ]);
  };

  return (
    <View style={[ui.card, styles.row]}>
      <View
        style={[
          styles.avatarRing,
          { borderColor: tier.color, backgroundColor: withAlpha(tier.color, 0.12) },
        ]}
      >
        <TigerBadge size={52} />
      </View>

      <View style={styles.info}>
        <Text style={ui.h2} numberOfLines={1}>
          {name || 'Athlete'}
        </Text>
        {!!email && (
          <Text style={ui.muted} numberOfLines={1}>
            {email}
          </Text>
        )}
        <View style={styles.badgeRow}>
          <RankBox xp={xp} />
          <Text style={styles.xpText}>{formatXp(xp)}</Text>
        </View>
      </View>

      <Pressable
        style={styles.logoutBtn}
        onPress={confirmSignOut}
        hitSlop={8}
        accessibilityLabel="Log out"
      >
        <Ionicons name="log-out-outline" size={19} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 4 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  xpText: { color: colors.volt, fontSize: 12, fontWeight: '800', fontVariant: ['tabular-nums'] },
  logoutBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
