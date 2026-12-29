import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ConfirmModal from '../../../components/ConfirmModal';
import RankBox from '../../../components/RankBox';
import TigerBadge from '../../../components/TigerBadge';
import { formatXp, getTierProgress, withAlpha } from '../../../constants/tiers';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import { ui } from '../../../theme/typography';
import type { ProfileRank } from '../types';

interface IdentityCardProps {
  name: string;
  handle?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  age?: number | null;
  country?: string | null;
  region?: string | null;
  bodyWeightKg?: number | null;
  xp: number;
  rank?: ProfileRank | null;
  strengthTier?: string | null;
  onSignOut: () => void;
}

export default function IdentityCard({
  name,
  handle,
  bio,
  avatarUrl,
  age,
  country,
  region,
  bodyWeightKg,
  xp,
  rank,
  strengthTier,
  onSignOut,
}: IdentityCardProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { tier } = getTierProgress(xp);
  const location = [region, country].filter(Boolean).join(', ');

  return (
    <View style={[ui.card, styles.card]}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.avatarRing,
            { borderColor: tier.color, backgroundColor: withAlpha(tier.color, 0.12) },
          ]}
        >
          {avatarUrl ? (
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
          ) : (
            <TigerBadge size={52} />
          )}
        </View>

        <View style={styles.info}>
          <Text style={ui.h2} numberOfLines={1}>
            {name || 'Athlete'}
          </Text>

          {!!handle && (
            <Text style={styles.handleText} numberOfLines={1}>
              @{handle}
            </Text>
          )}

          <View style={styles.badgeRow}>
            <RankBox xp={xp} />
            <Text style={styles.xpText}>{formatXp(xp)}</Text>
          </View>
        </View>

        <Pressable
          style={styles.logoutBtn}
          onPress={() => setConfirmOpen(true)}
          hitSlop={8}
          accessibilityLabel="Log out"
        >
          <Ionicons name="log-out-outline" size={19} color={colors.textSecondary} />
        </Pressable>
      </View>

      {!!bio && <Text style={ui.body}>{bio}</Text>}

      {(!!rank?.title || !!strengthTier || age !== null || !!location || bodyWeightKg !== null) && (
        <View style={styles.metaRow}>
          {!!rank?.title && (
            <View style={[styles.metaChip, { borderColor: withAlpha(tier.color, 0.45) }]}>
              <Ionicons name="trophy-outline" size={12} color={tier.color} />
              <Text style={[styles.metaText, { color: tier.color }]}>{rank.title}</Text>
            </View>
          )}

          {!!strengthTier && (
            <View style={styles.metaChip}>
              <Ionicons name="barbell-outline" size={12} color={colors.volt} />
              <Text style={styles.metaText}>Strength: {strengthTier}</Text>
            </View>
          )}

          {age != null && (
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>{age} yrs</Text>
            </View>
          )}

          {bodyWeightKg != null && (
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>{bodyWeightKg} kg</Text>
            </View>
          )}

          {!!location && (
            <View style={styles.metaChip}>
              <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
              <Text style={styles.metaText}>{location}</Text>
            </View>
          )}
        </View>
      )}

      <ConfirmModal
        visible={confirmOpen}
        title="Log out?"
        message="Your local workout history stays saved on this device."
        confirmLabel="Log out"
        destructive
        icon="log-out-outline"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          onSignOut();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: 60, height: 60, borderRadius: 30 },
  info: { flex: 1, gap: 3 },
  handleText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  xpText: {
    color: colors.volt,
    fontSize: 12,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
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