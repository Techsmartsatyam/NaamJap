import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import type { ChartPoint } from '../../features/analytics/analyticsSelectors';
import type { ThemePalette } from '../../theme/colors';

type RangeKey = 'week' | 'month' | 'year';

interface ProgressLineChartProps {
  range: RangeKey;
  onChangeRange: (next: RangeKey) => void;
  points: ChartPoint[];
  palette: ThemePalette;
}

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = (prev.x + curr.x) / 2;
    d += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export const ProgressLineChart = React.memo(function ProgressLineChart({
  range,
  onChangeRange,
  points,
  palette,
}: ProgressLineChartProps) {
  const [chartWidth, setChartWidth] = useState(300);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const hasData = useMemo(() => points.some((p) => p.value > 0), [points]);
  const maxValue = useMemo(() => Math.max(10, ...points.map((p) => p.value)), [points]);

  const height = 176;
  const padLeft = 40;
  const padRight = 10;
  const padTop = 14;
  const padBottom = 28;
  const plotW = Math.max(120, chartWidth - padLeft - padRight);
  const plotH = height - padTop - padBottom;

  const coords = useMemo(() => {
    const denom = Math.max(1, points.length - 1);
    return points.map((pt, idx) => ({
      ...pt,
      x: padLeft + (idx / denom) * plotW,
      y: padTop + plotH - (pt.value / maxValue) * plotH,
    }));
  }, [points, plotW, plotH, maxValue]);

  const linePath = useMemo(() => buildSmoothPath(coords), [coords]);
  const areaPath = useMemo(() => {
    if (coords.length < 2) return '';
    const last = coords[coords.length - 1];
    const first = coords[0];
    return `${linePath} L ${last.x} ${padTop + plotH} L ${first.x} ${padTop + plotH} Z`;
  }, [coords, linePath, plotH]);

  const selectedPoint = useMemo(() => {
    if (!selectedKey) return coords[coords.length - 1] ?? null;
    return coords.find((c) => c.key === selectedKey) ?? coords[coords.length - 1] ?? null;
  }, [coords, selectedKey]);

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
          <Ionicons name="trending-up-outline" size={18} color={palette.accent} />
          <Text style={[styles.cardTitle, { color: palette.primary }]}>Progress Trend</Text>
        </View>
        <View style={[styles.segment, { borderColor: palette.border, backgroundColor: palette.background }]}>
          {(['week', 'month', 'year'] as const).map((r) => {
            const active = range === r;
            const label = r === 'week' ? 'W' : r === 'month' ? 'M' : 'Y';
            return (
              <Pressable
                key={r}
                onPress={() => {
                  onChangeRange(r);
                  setSelectedKey(null);
                }}
                style={[styles.segmentBtn, active && { backgroundColor: palette.primary }]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? palette.heroText : palette.subtleText },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {selectedPoint && hasData ? (
        <View
          style={[
            styles.tooltip,
            { backgroundColor: `${palette.primary}12`, borderColor: `${palette.accent}66` },
          ]}
        >
          <Text style={[styles.tooltipText, { color: palette.text }]}>
            {selectedPoint.fullLabel}:{' '}
            <Text style={{ color: palette.primary, fontWeight: '700' }}>
              {selectedPoint.value} Jap
            </Text>
          </Text>
        </View>
      ) : null}

      <View onLayout={handleLayout} style={styles.chartBox}>
        {!hasData ? (
          <View style={styles.emptyBox}>
            <Ionicons name="analytics-outline" size={28} color={palette.subtleText} />
            <Text style={[styles.emptyTitle, { color: palette.text }]}>No trend data yet</Text>
            <Text style={[styles.emptySub, { color: palette.subtleText }]}>
              Complete Jap counts to build your {range} progress curve.
            </Text>
          </View>
        ) : (
          <View>
            <Svg width={chartWidth} height={height}>
              <Defs>
                <LinearGradient id="progressAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0%" stopColor={palette.accent} stopOpacity={0.34} />
                  <Stop offset="100%" stopColor={palette.accent} stopOpacity={0.02} />
                </LinearGradient>
              </Defs>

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

              {areaPath ? <Path d={areaPath} fill="url(#progressAreaGrad)" /> : null}
              <Path
                d={linePath}
                fill="none"
                stroke={palette.accent}
                strokeWidth={2.5}
                strokeLinecap="round"
              />

              {coords.map((c) => {
                const isSelected = selectedPoint?.key === c.key;
                const showLabel =
                  range === 'year'
                    ? true
                    : Boolean(c.label);
                return (
                  <React.Fragment key={c.key}>
                    {isSelected || range !== 'month' ? (
                      <Circle
                        cx={c.x}
                        cy={c.y}
                        r={isSelected ? 5 : 2.8}
                        fill={isSelected ? palette.primary : palette.card}
                        stroke={isSelected ? palette.accent : palette.accent}
                        strokeWidth={isSelected ? 2 : 1.5}
                      />
                    ) : null}
                    {showLabel && c.label ? (
                      <SvgText
                        x={c.x}
                        y={height - 8}
                        fill={isSelected ? palette.primary : palette.subtleText}
                        fontSize={range === 'year' ? 8.5 : 9.5}
                        fontWeight={isSelected ? '700' : '400'}
                        textAnchor="middle"
                      >
                        {c.label}
                      </SvgText>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </Svg>

            <View
              style={[
                styles.touchOverlay,
                { left: padLeft, right: padRight, top: padTop, bottom: padBottom },
              ]}
            >
              {coords.map((c) => (
                <Pressable
                  key={c.key}
                  onPress={() => setSelectedKey(c.key)}
                  style={styles.touchSlice}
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
  tooltip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, borderWidth: 1 },
  tooltipText: { fontSize: 12, fontVariant: ['tabular-nums'] },
  chartBox: { width: '100%', minHeight: 176, justifyContent: 'center' },
  touchOverlay: { position: 'absolute', flexDirection: 'row' },
  touchSlice: { flex: 1 },
  emptyBox: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28, gap: 6 },
  emptyTitle: { fontSize: 14, fontWeight: '700' },
  emptySub: { fontSize: 12, textAlign: 'center' },
});
