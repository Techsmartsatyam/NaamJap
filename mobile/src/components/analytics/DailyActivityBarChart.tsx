import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Rect, Text as SvgText } from 'react-native-svg';
import type { ChartPoint } from '../../features/analytics/analyticsSelectors';
import type { ThemePalette } from '../../theme/colors';

interface DailyActivityBarChartProps {
  range: 7 | 30;
  onChangeRange: (next: 7 | 30) => void;
  points: ChartPoint[];
  palette: ThemePalette;
}

export const DailyActivityBarChart = React.memo(function DailyActivityBarChart({
  range,
  onChangeRange,
  points,
  palette,
}: DailyActivityBarChartProps) {
  const [chartWidth, setChartWidth] = useState(300);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const hasAnyActivity = useMemo(() => points.some((p) => p.value > 0), [points]);
  const maxValue = useMemo(
    () => Math.max(10, ...points.map((p) => p.value)),
    [points]
  );

  const selectedPoint = useMemo(() => {
    if (!selectedKey) return points[points.length - 1] ?? null;
    return points.find((p) => p.key === selectedKey) ?? points[points.length - 1] ?? null;
  }, [points, selectedKey]);

  const height = 164;
  const padLeft = 36;
  const padRight = 8;
  const padTop = 12;
  const padBottom = 26;
  const plotW = Math.max(120, chartWidth - padLeft - padRight);
  const plotH = height - padTop - padBottom;
  const stepW = plotW / Math.max(1, points.length);
  const barW = range === 7 ? Math.min(26, stepW * 0.56) : Math.max(4, stepW * 0.65);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = Math.floor(e.nativeEvent.layout.width);
    if (w > 0 && Math.abs(w - chartWidth) > 2) {
      setChartWidth(w);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="bar-chart-outline" size={18} color={palette.accent} />
          <Text style={[styles.cardTitle, { color: palette.primary }]}>Daily Activity</Text>
        </View>
        <View style={[styles.segment, { borderColor: palette.border, backgroundColor: palette.background }]}>
          {([7, 30] as const).map((days) => {
            const active = range === days;
            return (
              <Pressable
                key={days}
                onPress={() => {
                  onChangeRange(days);
                  setSelectedKey(null);
                }}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: palette.primary },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? palette.heroText : palette.subtleText },
                  ]}
                >
                  {days}D
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {selectedPoint && hasAnyActivity ? (
        <View
          style={[
            styles.selectedBadge,
            { backgroundColor: `${palette.accent}1A`, borderColor: `${palette.accent}55` },
          ]}
        >
          <Text style={[styles.selectedText, { color: palette.text }]}>
            {selectedPoint.fullLabel}:{' '}
            <Text style={{ color: palette.primary, fontWeight: '700' }}>
              {selectedPoint.value} Jap
            </Text>
          </Text>
        </View>
      ) : null}

      <View onLayout={handleLayout} style={styles.chartBox}>
        {!hasAnyActivity ? (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-outline" size={28} color={palette.subtleText} />
            <Text style={[styles.emptyTitle, { color: palette.text }]}>No activity recorded yet</Text>
            <Text style={[styles.emptySub, { color: palette.subtleText }]}>
              Start Naam Jap to see your last {range} days here.
            </Text>
          </View>
        ) : (
          <View>
            <Svg width={chartWidth} height={height}>
              {/* Horizontal grid lines & Y axis labels */}
              {[0, 0.5, 1].map((frac) => {
                const y = padTop + plotH * (1 - frac);
                const val = Math.round(maxValue * frac);
                return (
                  <React.Fragment key={frac}>
                    <Line
                      x1={padLeft}
                      y1={y}
                      x2={chartWidth - padRight}
                      y2={y}
                      stroke={palette.border}
                      strokeDasharray={frac === 0 ? undefined : '3,3'}
                      strokeWidth={1}
                    />
                    <SvgText
                      x={padLeft - 6}
                      y={y + 4}
                      fill={palette.subtleText}
                      fontSize={9.5}
                      textAnchor="end"
                    >
                      {val}
                    </SvgText>
                  </React.Fragment>
                );
              })}

              {/* Bars */}
              {points.map((pt, idx) => {
                const barH = pt.value > 0 ? Math.max(4, (pt.value / maxValue) * plotH) : 2;
                const x = padLeft + idx * stepW + (stepW - barW) / 2;
                const y = padTop + plotH - barH;
                const isSelected = selectedPoint?.key === pt.key;
                const fill = isSelected
                  ? palette.primary
                  : pt.value > 0
                    ? palette.accent
                    : `${palette.border}99`;

                return (
                  <React.Fragment key={pt.key}>
                    <Rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx={Math.min(4, barW / 2)}
                      fill={fill}
                      opacity={isSelected ? 1 : pt.value > 0 ? 0.85 : 0.4}
                    />
                    {pt.label ? (
                      <SvgText
                        x={padLeft + idx * stepW + stepW / 2}
                        y={height - 8}
                        fill={isSelected ? palette.primary : palette.subtleText}
                        fontSize={9.5}
                        fontWeight={isSelected ? '700' : '400'}
                        textAnchor="middle"
                      >
                        {pt.label}
                      </SvgText>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </Svg>

            {/* Transparent touch overlay aligned with each bar */}
            <View
              style={[
                styles.touchOverlay,
                { left: padLeft, right: padRight, top: padTop, bottom: padBottom },
              ]}
            >
              {points.map((pt) => (
                <Pressable
                  key={pt.key}
                  onPress={() => setSelectedKey(pt.key)}
                  style={styles.touchSlice}
                  accessibilityLabel={`Inspect ${pt.fullLabel}, ${pt.value} jap`}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16, gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  segment: { flexDirection: 'row', borderRadius: 999, borderWidth: 1, padding: 2 },
  segmentBtn: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 999 },
  segmentText: { fontSize: 11.5, fontWeight: '700' },
  selectedBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  selectedText: { fontSize: 12, fontVariant: ['tabular-nums'] },
  chartBox: { width: '100%', minHeight: 164, justifyContent: 'center' },
  touchOverlay: { position: 'absolute', flexDirection: 'row' },
  touchSlice: { flex: 1 },
  emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28, gap: 6 },
  emptyTitle: { fontSize: 14, fontWeight: '700' },
  emptySub: { fontSize: 12, textAlign: 'center' },
});
