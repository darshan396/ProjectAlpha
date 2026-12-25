import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RankBox } from '../../components/RankBox';
import { TigerBadge } from '../../components/TigerBadge';
import { getTierProgress } from '../../constants/tiers';
import { COLORS } from '../../theme/colors';
import { RADIUS, SPACING, createGlow } from '../../theme/spacing';
import { FONT_SIZE, FONT_WEIGHT } from '../../theme/typography';
import { formatCompactNumber } from '../../utils/format';
import type { UnitSystem } from '../../utils/units';
import type { ProfileUser } from '../profile/types';

export interface IdentityCardProps {
  user: ProfileUser;
  lifetimeXp: number;
  unitSystem: UnitSystem;
  onToggleUnit: () => void;
  onToggleFollow: () => void;
  onPressRank: () => void;
  onPressOptions: () => void;
}

export function IdentityCard({
  user,
  lifetimeXp,
  unitSystem,
  onToggleUnit,
  onToggleFollow,
  onPressRank,
  onPressOptions,
}: IdentityCardProps) {
  const progress = getTierProgress(lifetimeXp);
  const ringColor = progress.tier.id === 'tiger' ? COLORS.volt : progress.tier.color;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.identityLeft}>
          <TigerBadge
            size={64}
            ringColor={ringColor}
            showRankBadge={false}
            glow
          />
          <View style={styles.nameColumn}>
            <Text style={styles.name} numberOfLines={1}>
              {user.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              Age: {user.age} • {user.gender} • {user.location}
            </Text>
            <Text style={styles.handle} numberOfLines={1}>
              {user.handle}
            </Text>
          </View>
        </View>

        <RankBox xp={lifetimeXp} onPress={onPressRank} />
      </View>

      <Text style={styles.bio}>{user.bio}</Text>

      <View style={styles.bottomRow}>
        <View style={styles.countsGroup}>
          <View style={styles.countItem}>
            <Text style={styles.countValue}>
              {formatCompactNumber(user.followersCount)}
            </Text>
            <Text style={styles.countLabel}>Followers</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.countItem}>
            <Text style={styles.countValue}>
              {formatCompactNumber(user.followingCount)}
            </Text>
            <Text style={styles.countLabel}>Following</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.unitChip}
            onPress={onToggleUnit}>
            <Ionicons
              name="swap-horizontal"
              size={12}
              color={COLORS.volt}
            />
            <Text style={styles.unitChipText}>
              {unitSystem === 'metric' ? 'kg / km' : 'lbs / mi'}
            </Text>
          </TouchableOpacity>

          {user.isCurrentUser ? (
            <TouchableOpacity
              activeOpacity={0.84}
              style={styles.editBtn}
              onPress={onPressOptions}>
              <Ionicons
                name="settings-outline"
                size={14}
                color={COLORS.textPrimary}
              />
              <Text style={styles.editBtnText}>Manage</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.followBtn,
                user.isFollowing && styles.followingBtn,
                !user.isFollowing && createGlow(COLORS.volt, 0.35, 8, 5),
              ]}
              onPress={onToggleFollow}>
              <Ionicons
                name={user.isFollowing ? 'checkmark' : 'person-add-outline'}
                size={14}
                color={
                  user.isFollowing ? COLORS.textPrimary : COLORS.textOnVolt
                }
              />
              <Text
                style={[
                  styles.followBtnText,
                  user.isFollowing && styles.followingBtnText,
                ]}>
                {user.isFollowing ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.base - 2,
    marginBottom: SPACING.base,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  identityLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  nameColumn: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 19,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  meta: {
    fontSize: 11.5,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textSecondary,
  },
  handle: {
    fontSize: 12.5,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.volt,
    marginTop: 1,
  },
  bio: {
    fontSize: FONT_SIZE.md,
    lineHeight: 18,
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: SPACING.md,
    gap: SPACING.sm,
  },
  countsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  countItem: {
    alignItems: 'flex-start',
  },
  countValue: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
  },
  countLabel: {
    fontSize: 10.5,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textMuted,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.borderSubtle,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  unitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
  },
  unitChipText: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.textPrimary,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceElevated,
  },
  editBtnText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.textPrimary,
  },
  followBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.volt,
  },
  followingBtn: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.volt,
  },
  followBtnText: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textOnVolt,
  },
  followingBtnText: {
    color: COLORS.volt,
  },
});