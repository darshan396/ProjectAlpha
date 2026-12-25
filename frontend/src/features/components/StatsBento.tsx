import React, { useId } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Polygon,
  Polyline,
  Stop,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme/colors';
import { RADIUS, SPACING } from '../../theme/spacing';
import { FONT_WEIGHT } from '../../theme/typography';
import {
  formatDistance,
  formatNumber,
  formatPace,
} from '../../utils/format';
import type { DistanceUnit } from '../../utils/units';
import type {
  DetailSheetType,
  FavoriteActivitySummary,
  ProfileStatsSummary,
} from '../profile/types';

export interface StatsBentoProps {
  stats: ProfileStatsSummary;
  favorite: FavoriteActivitySummary;
  distanceUnit: DistanceUnit;
  onOpenSheet: (sheet: DetailSheetType) => void;
}

function StatsSparkline({ data }: { data: number[] }) {
  const rawId = useId();
  const gradId = `spark-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const width = 128;
  const height = 42;
  const padX = 4;
  const padY = 6;
  const values = data.length >= 2 ? data : [0, 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);

  const points = values.map((val, index) => {
    const x =
      padX + (index / (values.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((val - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const lineStr = points.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr = [
    `${points[0].x},${height - 2}`,
    lineStr,
    `${points[points.length - 1].x},${height - 2}`,
  ].join(' ');
  const last = points[points.length - 1];

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Defs>
        <SvgLinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={COLORS.volt} stopOpacity="0.35" />
          <Stop offset="1" stopColor={COLORS.volt} stopOpacity="0" />
        </SvgLinearGradient>
      </Defs>
      <Polygon points={areaStr} fill={`url(#${gradId})`} />
      <Polyline
        points={lineStr}
        fill="none"
        stroke={COLORS.volt}
        strokeWidth={2.2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <Circle cx={last.x} cy={last.y} r={3.5} fill={COLORS.volt} />
    </Svg>
  );
}

export function StatsBento({
  stats,
  favorite,
  distanceUnit,
  onOpenSheet,
}: StatsBentoProps) {
  return (
    <View style={styles.row}>
      <TouchableOpacity
        activeOpacity={0.82}
        style={styles.card}
        onPress={() => onOpenSheet('stats')}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Stats</Text>
          <Ionicons
            name="chevron-forward"
            size={15}
            color={COLORS.textMuted}
          />
        </View>

        <Text style={styles.primaryValue}>
          {formatNumber(stats.totalActivities)}
        </Text>
        <Text style={styles.primaryLabel}>Activities</Text>

        <View style={styles.sparkWrap}>
          <StatsSparkline data={stats.sparkline} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.82}
        style={styles.card}
        onPress={() => onOpenSheet('favorite')}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Favourite</Text>
          <Ionicons
            name="chevron-forward"
            size={15}
            color={COLORS.textMuted}
          />
        </View>

        <View style={styles.favIconWrap}>
          <Ionicons name="trail-sign" size={18} color={COLORS.volt} />
        </View>

        <Text style={styles.favTitle} numberOfLines={1}>
          {favorite.name}
        </Text>
        <Text style={styles.favMeta} numberOfLines={1}>
          {favorite.frequencyPercent}% •{' '}
          {formatDistance(favorite.totalDistanceKm, distanceUnit, 0)}
        </Text>
        <Text style={styles.favSub} numberOfLines={1}>
          Avg {formatPace(favorite.avgPaceSecPerKm, distanceUnit)}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.cardGap,
    marginBottom: SPACING.base,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: FONT_WEIGHT.extrabold,
    color: COLORS.textPrimary,
  },
  primaryValue: {
    fontSize: 24,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.volt,
    letterSpacing: -0.4,
  },
  primaryLabel: {
    fontSize: 11.5,
    fontWeight: FONT_WEIGHT.semibold,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  sparkWrap: {
    marginTop: 2,
  },
  favIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.voltSoft,
    borderWidth: 1,
    borderColor: COLORS.voltGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
  },
  favTitle: {
    fontSize: 17,
    fontWeight: FONT_WEIGHT.black,
    color: COLORS.textPrimary,
  },
  favMeta: {
    fontSize: 12,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.volt,
    marginTop: 2,
  },
  favSub: {
    fontSize: 11,
    fontWeight: FONT_WEIGHT.medium,
    color: COLORS.textMuted,
    marginTop: 3,
  },
});