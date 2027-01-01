import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../../theme/colors';
import { radius, spacing } from '../../../theme/spacing';
import type { Receipt } from '../types';

const WEEKS = 16;
const CELL_GAP = 3;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAY_LABELS = ['M', '', 'W', '', 'F', '', ''];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface GridCell {
  key: string;
  date: Date;
  active: boolean;
  isToday: boolean;
  isFuture: boolean;
}

const stripTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

const addDays = (d: Date, delta: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);

const toLocalDayKey = (value: string | number | Date): string | null => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const keyToDayNumber = (key: string): number => {
  const [y, m, d] = key.split('-').map(Number);
  return Math.floor(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1) / 86_400_000);
};

const formatShortDate = (d: Date) =>
  `${SHORT_DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;

export default function WorkoutStreakCard({ history }: { history: Receipt[] }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const data = useMemo(() => {
    const today = stripTime(new Date());
    const todayKey = toLocalDayKey(today) ?? '';
    const activeKeys = new Set<string>();

    for (const item of history) {
      const key = toLocalDayKey(item.date);
      if (key) activeKeys.add(key);
    }

    const workedOutToday = activeKeys.has(todayKey);

    let currentStreak = 0;
    const yesterday = addDays(today, -1);
    const yesterdayKey = toLocalDayKey(yesterday) ?? '';
    let cursor = workedOutToday ? today : activeKeys.has(yesterdayKey) ? yesterday : null;
    while (cursor) {
      const key = toLocalDayKey(cursor) ?? '';
      if (!activeKeys.has(key)) break;
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }

    const sortedKeys = Array.from(activeKeys).sort();
    let bestStreak = 0;
    let run = 0;
    let prevDay = -Infinity;
    for (const key of sortedKeys) {
      const num = keyToDayNumber(key);
      run = num - prevDay === 1 ? run + 1 : 1;
      if (run > bestStreak) bestStreak = run;
      prevDay = num;
    }

    const offsetFromMonday = (today.getDay() + 6) % 7;
    const currentWeekMonday = addDays(today, -offsetFromMonday);
    const startMonday = addDays(currentWeekMonday, -(WEEKS - 1) * 7);

    const weeks: GridCell[][] = [];
    const cellLookup = new Map<string, GridCell>();

    for (let w = 0; w < WEEKS; w++) {
      const col: GridCell[] = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = addDays(startMonday, w * 7 + d);
        const key = toLocalDayKey(cellDate) ?? '';
        const isFuture = cellDate.getTime() > today.getTime();
        const cell: GridCell = {
          key,
          date: cellDate,
          active: !isFuture && activeKeys.has(key),
          isToday: key === todayKey,
          isFuture,
        };
        col.push(cell);
        cellLookup.set(key, cell);
      }
      weeks.push(col);
    }

    const firstMonth = weeks[0]?.[0]?.date.getMonth();
    const skipFirstLabel =
      weeks[1]?.[0]?.date.getMonth() !== firstMonth ||
      weeks[2]?.[0]?.date.getMonth() !== firstMonth;

    const monthLabels: { weekIndex: number; label: string }[] = [];
    let lastMonth = -1;
    let lastLabelIdx = -99;

    for (let w = 0; w < WEEKS - 1; w++) {
      const monday = weeks[w]?.[0]?.date;
      if (!monday) continue;
      const month = monday.getMonth();
      const isChange = w === 0 ? !skipFirstLabel : month !== lastMonth;
      if (isChange && w - lastLabelIdx >= 3) {
        monthLabels.push({ weekIndex: w, label: MONTHS[month] ?? '' });
        lastLabelIdx = w;
      }
      lastMonth = month;
    }

    return {
      weeks,
      cellLookup,
      monthLabels,
      workedOutToday,
      currentStreak,
      bestStreak,
    };
  }, [history]);

  const selectedCell = selectedKey ? data.cellLookup.get(selectedKey) ?? null : null;

  return (
    <LinearGradient
      colors={[colors.surfaceElevated, colors.surface] as const}
      style={styles.card}
    >
      <View style={styles.topRow}>
        <View style={styles.streakPill}>
          <Ionicons
            name="flame"
            size={15}
            color={data.currentStreak > 0 ? colors.volt : colors.textMuted}
          />
          <Text style={styles.streakValue}>
            {data.currentStreak} {data.currentStreak === 1 ? 'day' : 'days'}
          </Text>
          <Text style={styles.streakLabel}>STREAK</Text>
        </View>

        <View
          style={[
            styles.statusPill,
            data.workedOutToday ? styles.statusPillDone : styles.statusPillPending,
          ]}
        >
          <Ionicons
            name={data.workedOutToday ? 'checkmark-circle' : 'ellipse-outline'}
            size={13}
            color={data.workedOutToday ? colors.volt : colors.textMuted}
          />
          <Text
            style={[
              styles.statusPillText,
              data.workedOutToday ? styles.statusTextDone : styles.statusTextPending,
            ]}
          >
            {data.workedOutToday ? 'Worked out today' : 'No workout today'}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.gridWrap}>
        <View style={styles.monthRow}>
          <View style={styles.weekdaySpacer} />
          <View style={styles.monthTrack}>
            {data.monthLabels.map((item) => (
              <Text
                key={`${item.label}-${item.weekIndex}`}
                style={[
                  styles.monthText,
                  { left: `${(item.weekIndex / WEEKS) * 100}%` },
                ]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            ))}
          </View>
        </View>

        <View style={styles.gridBody}>
          <View style={styles.weekdayCol}>
            {WEEKDAY_LABELS.map((label, idx) => (
              <View key={idx} style={styles.weekdaySlot}>
                <Text style={styles.weekdayText}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.weeksRow}>
            {data.weeks.map((week, wIdx) => (
              <View key={wIdx} style={styles.weekCol}>
                {week.map((cell) => {
                  const isSelected = selectedKey === cell.key;
                  return (
                    <Pressable
                      key={cell.key}
                      disabled={cell.isFuture}
                      onPress={() =>
                        setSelectedKey((prev) => (prev === cell.key ? null : cell.key))
                      }
                      style={[
                        styles.cell,
                        cell.active ? styles.cellActive : styles.cellEmpty,
                        cell.isFuture && styles.cellFuture,
                        !cell.active && cell.isToday && styles.cellToday,
                        isSelected && styles.cellSelected,
                      ]}
                      accessibilityLabel={`${formatShortDate(cell.date)}: ${
                        cell.active ? 'worked out' : 'no workout'
                      }`}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        {selectedCell ? (
          <Text style={styles.detailText} numberOfLines={1}>
            <Text style={styles.detailDate}>{formatShortDate(selectedCell.date)}</Text>
            {selectedCell.active ? ' · Worked out' : ' · No workout'}
          </Text>
        ) : (
          <Text style={styles.detailText} numberOfLines={1}>
            Best streak:{' '}
            <Text style={styles.detailAccent}>
              {data.bestStreak} {data.bestStreak === 1 ? 'day' : 'days'}
            </Text>
            {' · Tap a day'}
          </Text>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  streakValue: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  streakLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  statusPillDone: {
    backgroundColor: colors.voltDim,
    borderColor: colors.voltBorder,
  },
  statusPillPending: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  statusTextDone: {
    color: colors.volt,
  },
  statusTextPending: {
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  gridWrap: {
    gap: 6,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weekdaySpacer: {
    width: 12,
  },
  monthTrack: {
    flex: 1,
    height: 14,
    position: 'relative',
  },
  monthText: {
    position: 'absolute',
    top: 0,
    width: 30,
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  gridBody: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 6,
  },
  weekdayCol: {
    width: 12,
    gap: CELL_GAP,
  },
  weekdaySlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  weeksRow: {
    flex: 1,
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  weekCol: {
    flex: 1,
    gap: CELL_GAP,
  },
  cell: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 3,
  },
  cellActive: {
    backgroundColor: colors.volt,
  },
  cellEmpty: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cellFuture: {
    opacity: 0.25,
  },
  cellToday: {
    borderColor: colors.voltBorder,
  },
  cellSelected: {
    borderWidth: 1.5,
    borderColor: colors.text,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  detailDate: {
    color: colors.text,
    fontWeight: '700',
  },
  detailAccent: {
    color: colors.volt,
    fontWeight: '800',
  },
});