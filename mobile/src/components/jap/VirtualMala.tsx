import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { theme } from '../../theme/theme';
import { MALA_BEAD_COUNT } from '../../utils/constants';

interface VirtualMalaProps {
  currentBead: number; // 0..107
  completedRounds: number;
}

export const VirtualMala = React.memo(function VirtualMala({
  currentBead,
  completedRounds,
}: VirtualMalaProps) {
  const size = 240;
  const center = size / 2;
  const radius = 98;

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
      <View style={styles.svgWrapper}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={center}
            cy={center}
            r={radius - 14}
            fill="none"
            stroke={theme.colors.saffron}
            strokeOpacity={0.25}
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
                r={isCurrent ? 4.2 : 2.3}
                fill={
                  isCurrent
                    ? theme.colors.maroon
                    : isDone
                      ? theme.colors.saffron
                      : theme.colors.lotusPink
                }
                fillOpacity={isCurrent || isDone ? 1 : 0.35}
              />
            );
          })}
          {/* Meru bead at top */}
          <Circle cx={center} cy={center - radius - 8} r={5} fill={theme.colors.peacockGreen} />
        </Svg>

        <View style={styles.centerLabel} pointerEvents="none">
          <Text style={styles.labelCaption}>MALA PROGRESS</Text>
          <Text style={styles.beadCount}>
            {currentBead} / {MALA_BEAD_COUNT}
          </Text>
          <Text style={styles.roundsText}>
            {completedRounds} {completedRounds === 1 ? 'Round' : 'Rounds'} Completed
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
    width: 240,
    height: 240,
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
    color: theme.colors.subtleText,
  },
  beadCount: {
    fontSize: 26,
    fontWeight: '700',
    color: theme.colors.maroon,
    marginTop: 2,
  },
  roundsText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.peacockGreen,
    marginTop: 2,
  },
});
