import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';
import { theme } from '../../theme/theme';

/**
 * Original Radha-Krishna & Vrindavan-inspired devotional illustration
 * featuring a bansuri (flute), peacock feather, and lotus petals.
 */
export function RadhaKrishnaHeroIllustration({ size = 112 }: { size?: number }) {
  return (
    <View style={styles.heroArtContainer} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <Defs>
          <LinearGradient id="featherGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={theme.colors.peacockGreen} stopOpacity="0.95" />
            <Stop offset="100%" stopColor={theme.colors.saffron} stopOpacity="0.85" />
          </LinearGradient>
        </Defs>

        {/* Soft aura */}
        <Circle cx="60" cy="60" r="52" fill={theme.colors.saffron} fillOpacity="0.14" />
        <Circle cx="60" cy="60" r="40" fill={theme.colors.lotusPink} fillOpacity="0.14" />

        {/* Peacock feather */}
        <Path
          d="M72 18 C88 22, 92 42, 74 56 C62 65, 52 54, 58 40 C62 30, 66 22, 72 18 Z"
          fill="url(#featherGrad)"
        />
        <Ellipse cx="73" cy="36" rx="7" ry="10" fill={theme.colors.maroon} />
        <Ellipse cx="73" cy="36" rx="3.5" ry="5" fill={theme.colors.saffron} />

        {/* Bansuri (Flute) */}
        <Path
          d="M22 76 L96 52"
          stroke={theme.colors.saffron}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Circle cx="44" cy="69" r="1.6" fill={theme.colors.maroon} />
        <Circle cx="54" cy="66" r="1.6" fill={theme.colors.maroon} />
        <Circle cx="64" cy="62.5" r="1.6" fill={theme.colors.maroon} />
        <Circle cx="74" cy="59" r="1.6" fill={theme.colors.maroon} />

        {/* Lotus petals at base */}
        <Path
          d="M60 80 C52 88, 46 96, 60 102 C74 96, 68 88, 60 80 Z"
          fill={theme.colors.lotusPink}
          fillOpacity="0.9"
        />
        <Path
          d="M46 86 C38 90, 36 98, 52 100 C50 94, 48 90, 46 86 Z"
          fill={theme.colors.lotusPink}
          fillOpacity="0.65"
        />
        <Path
          d="M74 86 C82 90, 84 98, 68 100 C70 94, 72 90, 74 86 Z"
          fill={theme.colors.lotusPink}
          fillOpacity="0.65"
        />
      </Svg>
    </View>
  );
}

/**
 * Subtle lotus motif divider for devotional section separation.
 */
export function LotusDivider() {
  return (
    <View style={styles.dividerRow} pointerEvents="none">
      <View style={styles.line} />
      <Svg width={24} height={16} viewBox="0 0 24 16" fill="none">
        <Path
          d="M12 2 C9.5 6, 8.5 10, 12 13 C15.5 10, 14.5 6, 12 2 Z"
          fill={theme.colors.lotusPink}
        />
        <Path
          d="M6 6 C4 8.5, 4.5 11.5, 9.5 12.5 C8.5 10, 7.5 8, 6 6 Z"
          fill={theme.colors.saffron}
          fillOpacity="0.75"
        />
        <Path
          d="M18 6 C20 8.5, 19.5 11.5, 14.5 12.5 C15.5 10, 16.5 8, 18 6 Z"
          fill={theme.colors.saffron}
          fillOpacity="0.75"
        />
      </Svg>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  heroArtContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    width: '100%',
    paddingVertical: 2,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },
});
