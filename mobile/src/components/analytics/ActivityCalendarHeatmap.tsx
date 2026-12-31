import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import {
  buildCalendarMonth,
  formatShortDate,
  type CalendarCell,
} from '../../features/analytics/analyticsSelectors';
import type { ThemePalette } from '../../theme/colors';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

interface DeityAsset {
  id: string;
  label: string;
  source: ImageSourcePropType;
}

// Curated collection of 6 distinct local Hindu deity portraits (no duplicates, no remote URLs)
const DEITY_IMAGES: readonly DeityAsset[] = [
  {
    id: 'radha-krishna',
    label: 'Radha Krishna',
    source: require('../../../assets/images/hero-radha-krishna.jpg'),
  },
  {
    id: 'shiva',
    label: 'Lord Shiva',
    source: require('../../../assets/images/deities/shiva.jpg'),
  },
  {
    id: 'shri-ram',
    label: 'Shri Ram',
    source: require('../../../assets/images/deities/shri-ram.jpg'),
  },
  {
    id: 'hanuman',
    label: 'Hanuman Ji',
    source: require('../../../assets/images/deities/hanuman.jpg'),
  },
  {
    id: 'ganesha',
    label: 'Lord Ganesha',
    source: require('../../../assets/images/deities/ganesha.jpg'),
  },
  {
    id: 'durga',
    label: 'Maa Durga',
    source: require('../../../assets/images/deities/durga.jpg'),
  },
];

/**
 * Deterministic date-to-deity assignment using UTC day index:
 * - Same YYYY-MM-DD date always maps to the same deity across restarts.
 * - Consecutive dates cycle through all 6 distinct deities before repeating.
 * - Adjacent calendar days are guaranteed to display different deities.
 */
function getDeityForDateKey(dateKey: string): DeityAsset {
  const parts = dateKey.split('-').map(Number);
  const y = parts[0] || 2026;
  const m = (parts[1] || 1) - 1;
  const d = parts[2] || 1;
  const dayNumber = Math.floor(Date.UTC(y, m, d) / 86_400_000);
  const len = DEITY_IMAGES.length;
  const index = ((dayNumber % len) + len) % len;
  return DEITY_IMAGES[index];
}

interface ActivityCalendarHeatmapProps {
  dailyTotals: Map<string, number>;
  todayKey: string;
  palette: ThemePalette;
}

export const ActivityCalendarHeatmap = React.memo(function ActivityCalendarHeatmap({
  dailyTotals,
  todayKey,
  palette,
}: ActivityCalendarHeatmapProps) {
  const initialDate = useMemo(() => {
    const [y, m] = todayKey.split('-').map(Number);
    return { year: y, month: (m || 1) - 1 };
  }, [todayKey]);

  const [view, setView] = useState(initialDate);
  const [selectedCell, setSelectedCell] = useState<CalendarCell | null>(null);

  const monthData = useMemo(
    () => buildCalendarMonth(dailyTotals, view.year, view.month, todayKey),
    [dailyTotals, view.year, view.month, todayKey]
  );

  const goPrev = () => {
    setSelectedCell(null);
    setView((v) =>
      v.month === 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: v.month - 1 }
    );
  };

  const goNext = () => {
    setSelectedCell(null);
    setView((v) =>
      v.month === 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: v.month + 1 }
    );
  };

  const selectedDeity = selectedCell && selectedCell.count > 0
    ? getDeityForDateKey(selectedCell.key)
    : null;

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="calendar-outline" size={18} color={palette.accent} />
          <Text style={[styles.cardTitle, { color: palette.primary }]}>Activity Calendar</Text>
        </View>
        <View style={styles.monthNav}>
          <Pressable onPress={goPrev} style={[styles.navBtn, { borderColor: palette.border }]}>
            <Ionicons name="chevron-back" size={16} color={palette.text} />
          </Pressable>
          <Text style={[styles.monthTitle, { color: palette.text }]}>{monthData.title}</Text>
          <Pressable onPress={goNext} style={[styles.navBtn, { borderColor: palette.border }]}>
            <Ionicons name="chevron-forward" size={16} color={palette.text} />
          </Pressable>
        </View>
      </View>

      <View style={styles.weekHeader}>
        {WEEKDAYS.map((w, idx) => (
          <Text key={`${w}-${idx}`} style={[styles.weekLabel, { color: palette.subtleText }]}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {monthData.cells.map((cell) => {
          if (cell.day === null) {
            return <View key={cell.key} style={styles.cellSpacer} />;
          }

          const isActive = cell.count > 0;
          const isSelected = selectedCell?.key === cell.key;
          const deity = isActive ? getDeityForDateKey(cell.key) : null;

          return (
            <Pressable
              key={cell.key}
              onPress={() => setSelectedCell(cell)}
              accessibilityRole="button"
              accessibilityLabel={
                deity
                  ? `${formatShortDate(cell.key)}: ${cell.count} Jap (${deity.label})`
                  : `${formatShortDate(cell.key)}: 0 Jap`
              }
              style={[
                styles.cell,
                isActive ? styles.activeCell : styles.inactiveCell,
                {
                  borderColor: isSelected
                    ? palette.accent
                    : cell.isToday
                      ? palette.primary
                      : isActive
                        ? `${palette.accent}99`
                        : '#1A1A1A',
                  borderWidth: isSelected || cell.isToday ? 2 : 1,
                },
              ]}
            >
              {deity ? (
                <>
                  <Image
                    source={deity.source}
                    resizeMode="cover"
                    style={styles.cellImage}
                  />
                  <View style={styles.activeScrim} />
                </>
              ) : null}

              <Text style={[styles.cellText, isActive ? styles.activeCellText : styles.inactiveCellText]}>
                {cell.day}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footerRow}>
        <Text style={[styles.selectedText, { color: palette.subtleText }]}>
          {selectedCell
            ? selectedDeity
              ? `${formatShortDate(selectedCell.key)}: ${selectedCell.count} Jap • ${selectedDeity.label}`
              : `${formatShortDate(selectedCell.key)}: 0 Jap`
            : 'Tap any date to inspect count'}
        </Text>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, styles.inactiveCell]} />
            <Text style={[styles.legendLabel, { color: palette.subtleText }]}>Inactive</Text>
          </View>
          <View style={styles.legendItem}>
            <Image
              source={DEITY_IMAGES[0].source}
              resizeMode="cover"
              style={styles.legendSwatch}
            />
            <Text style={[styles.legendLabel, { color: palette.subtleText }]}>Active</Text>
          </View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  monthNav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { fontSize: 13, fontWeight: '700', minWidth: 74, textAlign: 'center' },
  weekHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  weekLabel: { width: '13.2%', textAlign: 'center', fontSize: 11, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'space-between' },
  cellSpacer: { width: '13.2%', aspectRatio: 1 },
  cell: {
    width: '13.2%',
    aspectRatio: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  activeCell: {
    backgroundColor: '#1B110C',
  },
  inactiveCell: {
    backgroundColor: '#000000',
  },
  cellImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  activeScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.34)',
  },
  cellText: {
    fontSize: 11,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    zIndex: 1,
  },
  activeCellText: {
    color: '#FFF9EC',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  inactiveCellText: {
    color: 'rgba(255, 255, 255, 0.62)',
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedText: { fontSize: 12, fontWeight: '600', fontVariant: ['tabular-nums'] },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendLabel: { fontSize: 10.5 },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
});
