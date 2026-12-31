import React, { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useJapThemeStore } from '../../features/jap/japThemeStore';
import { MALA_BEAD_COUNT } from '../../utils/constants';

interface VirtualMalaProps {
  currentBead: number; // 0..107
  completedRounds: number;
}

export const VirtualMala = React.memo(function VirtualMala({
  currentBead,
  completedRounds,
}: VirtualMalaProps) {
  const palette = useJapThemeStore((s) => s.japPalette);
  const { width } = useWindowDimensions();
  const size = Math.min(250, Math.max(200, Math.round(width * 0.58)));
  const center = size / 2;
  const radius = Math.round(size * 0.41);

  const beads = useMemo(() => {
    return Array.from({ length: MALA_BEAD_COUNT }, (_, i) => {
      const angle = (i / MALA_BEAD_COUNT) * Math.PI * 2 - Math.PI / 2;
      return {
        index: i,
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      };
    });
  }, [center, radius]);

  const activeBead = beads[currentBead] || beads[0];

  return (
    <View style={styles.container}>
      <View style={[styles.svgWrapper, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Sacred thread connecting all 108 beads */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.isDark ? '#E8A34B' : '#C9963B'}
            strokeOpacity={0.35}
            strokeWidth={1.2}
          />
          {/* Subtle inner ornamental ring */}
          <Circle
            cx={center}
            cy={center}
            r={radius - 13}
            fill="none"
            stroke={palette.isDark ? '#E8A34B' : '#C9963B'}
            strokeOpacity={0.22}
            strokeWidth={1}
          />

          {/* Soft golden halo behind current active bead */}
          <Circle
            cx={activeBead.x}
            cy={activeBead.y}
            r={7}
            fill={palette.accent}
            fillOpacity={0.28}
          />

          {beads.map((b) => {
            const isDone = b.index < currentBead;
            const isCurrent = b.index === currentBead;
            return (
              <Circle
                key={b.index}
                cx={b.x}
                cy={b.y}
                r={isCurrent ? 4.3 : isDone ? 2.5 : 2.1}
                fill={
                  isCurrent
                    ? palette.primary
                    : isDone
                      ? palette.isDark
                        ? '#E8A34B'
                        : '#C9963B'
                      : palette.isDark
                        ? '#D98BA0'
                        : '#E7C8CE'
                }
                stroke={
                  isDone || isCurrent
                    ? 'none'
                    : palette.isDark
                      ? 'none'
                      : 'rgba(128,61,69,0.22)'
                }
                strokeWidth={0.5}
                fillOpacity={isCurrent || isDone ? 1 : 0.72}
              />
            );
          })}

          {/* Meru (guru) bead at top */}
          <Circle
            cx={center}
            cy={center - radius - 9}
            r={5.8}
            fill={palette.primary}
            stroke={palette.isDark ? '#E8A34B' : '#C9963B'}
            strokeWidth={1.4}
          />
        </Svg>

        <View style={styles.centerLabel} pointerEvents="none">
          <Text style={[styles.labelCaption, { color: palette.subtleText }]}>MALA PROGRESS</Text>
          <Text style={[styles.beadCount, { color: palette.primary }]}>
            {currentBead} / {MALA_BEAD_COUNT}
          </Text>
          <Text style={[styles.roundsText, { color: palette.secondary }]}>
            {completedRounds} {completedRounds === 1 ? 'Mala' : 'Malas'} Done
          </Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
  },
  labelCaption: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  beadCount: {
    fontSize: 25,
    fontWeight: '700',
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  roundsText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
