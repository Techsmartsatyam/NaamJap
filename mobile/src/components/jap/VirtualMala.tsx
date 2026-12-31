import React, { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useThemeStore } from '../../theme/themeStore';
import { MALA_BEAD_COUNT } from '../../utils/constants';

interface VirtualMalaProps {
  currentBead: number; // 0..107
  completedRounds: number;
}

export const VirtualMala = React.memo(function VirtualMala({
  currentBead,
  completedRounds,
}: VirtualMalaProps) {
  const palette = useThemeStore((s) => s.palette);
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

  return (
    <View style={styles.container}>
      <View style={[styles.svgWrapper, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={center}
            cy={center}
            r={radius - 13}
            fill="none"
            stroke={palette.accent}
            strokeOpacity={0.28}
            strokeWidth={1}
          />
          {beads.map((b) => {
            const isDone = b.index < currentBead;
            const isCurrent = b.index === currentBead;
            return (
              <Circle
                key={b.index}
                cx={b.x}
                cy={b.y}
                r={isCurrent ? 4 : 2.1}
                fill={
                  isCurrent
                    ? palette.primary
                    : isDone
                      ? palette.accent
                      : palette.lotus
                }
                fillOpacity={isCurrent || isDone ? 1 : 0.35}
              />
            );
          })}
          {/* Meru bead at top */}
          <Circle cx={center} cy={center - radius - 8} r={4.5} fill={palette.secondary} />
        </Svg>

        <View style={styles.centerLabel} pointerEvents="none">
          <Text style={[styles.labelCaption, { color: palette.subtleText }]}>MALA PROGRESS</Text>
          <Text style={[styles.beadCount, { color: palette.primary }]}>
            {currentBead} / {MALA_BEAD_COUNT}
          </Text>
          <Text style={[styles.roundsText, { color: palette.secondary }]}>
            {completedRounds} {completedRounds === 1 ? 'Round' : 'Rounds'}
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
    fontWeight: '600',
    letterSpacing: 1,
  },
  beadCount: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 2,
  },
  roundsText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
