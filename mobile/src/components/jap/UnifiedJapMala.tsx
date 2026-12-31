import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { useJapThemeStore } from '../../features/jap/japThemeStore';
import { MALA_BEAD_COUNT } from '../../utils/constants';

const BUBBLE_DURATION_MS = 500;
const MAX_CONCURRENT_BUBBLES = 10;

/**
 * Isolated native-driver pulsing golden glow positioned over the active bead.
 * Uses Animated.View with transform/opacity (useNativeDriver: true) instead of
 * Animated.createAnimatedComponent(Circle) to avoid createAnimatedPropsHook
 * scheduleUpdate() update-depth crashes in React Native 0.88 + React 19.
 */
const ActiveBeadGlow = React.memo(function ActiveBeadGlow({
  x,
  y,
}: {
  x: number;
  y: number;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const scale = useMemo(
    () =>
      pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.76, 1.18],
      }),
    [pulse]
  );
  const opacity = useMemo(
    () =>
      pulse.interpolate({
        inputRange: [0, 1],
        outputRange: [0.35, 0.72],
      }),
    [pulse]
  );

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [pulse]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.activeBeadGlow,
        {
          left: x - 11,
          top: y - 11,
          opacity,
          transform: [{ scale }],
        },
      ]}
    />
  );
});

interface FloatingBubbleItem {
  id: number;
  text: string;
  xOffset: number;
  yOffset: number;
}

interface FloatingBubbleLayerHandle {
  spawn: (text: string, xOffset: number, yOffset: number) => void;
}

const FloatingNaamBubble = React.memo(function FloatingNaamBubble({
  id,
  text,
  xOffset,
  yOffset,
  onDone,
}: {
  id: number;
  text: string;
  xOffset: number;
  yOffset: number;
  onDone: (id: number) => void;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.88)).current;
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const anim = Animated.parallel([
      Animated.timing(translateY, {
        toValue: -88,
        duration: BUBBLE_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: BUBBLE_DURATION_MS,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 1.05,
        duration: BUBBLE_DURATION_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    anim.start(({ finished }) => {
      if (finished) {
        onDone(id);
      }
    });

    return () => {
      anim.stop();
    };
  }, [id, onDone, opacity, scale, translateY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.bubble,
        {
          left: '50%',
          top: yOffset,
          opacity,
          transform: [{ translateX: xOffset - 56 }, { translateY }, { scale }],
        },
      ]}
    >
      <Text style={styles.bubbleText} numberOfLines={1}>
        {text}
      </Text>
    </Animated.View>
  );
});

const FloatingBubbleLayer = React.memo(
  forwardRef<FloatingBubbleLayerHandle>(function FloatingBubbleLayer(_props, ref) {
    const bubbleIdRef = useRef(0);
    const mountedRef = useRef(true);
    const [bubbles, setBubbles] = useState<FloatingBubbleItem[]>([]);

    useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
      };
    }, []);

    const removeBubble = useCallback((id: number) => {
      if (!mountedRef.current) return;
      setBubbles((prev) => prev.filter((b) => b.id !== id));
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        spawn: (text: string, xOffset: number, yOffset: number) => {
          if (!mountedRef.current) return;
          const nextId = ++bubbleIdRef.current;
          setBubbles((prev) => [
            ...prev.slice(-(MAX_CONCURRENT_BUBBLES - 1)),
            {
              id: nextId,
              text,
              xOffset,
              yOffset,
            },
          ]);
        },
      }),
      []
    );

    if (bubbles.length === 0) return null;

    return (
      <View pointerEvents="none" style={styles.bubblesLayer}>
        {bubbles.map((b) => (
          <FloatingNaamBubble
            key={b.id}
            id={b.id}
            text={b.text}
            xOffset={b.xOffset}
            yOffset={b.yOffset}
            onDone={removeBubble}
          />
        ))}
      </View>
    );
  })
);

interface UnifiedJapMalaProps {
  count: number;
  currentBead: number; // 0..107
  completedRounds: number;
  mantraLabel: string;
  mantraDevanagari: string;
  onIncrement: () => void;
}

export const UnifiedJapMala = React.memo(function UnifiedJapMala({
  count,
  currentBead,
  completedRounds,
  mantraLabel,
  mantraDevanagari,
  onIncrement,
}: UnifiedJapMalaProps) {
  const palette = useJapThemeStore((s) => s.japPalette);
  const bubbleLayerRef = useRef<FloatingBubbleLayerHandle>(null);

  // Authoritative synchronous counter ref kept in sync with React state & store prop
  const countRef = useRef(count);
  const lastPropCountRef = useRef(count);
  const [displayCount, setDisplayCount] = useState(count);

  useEffect(() => {
    if (count !== lastPropCountRef.current) {
      lastPropCountRef.current = count;
      countRef.current = count;
      setDisplayCount(count);
    }
  }, [count]);

  // Single immediate touch handler (onPressIn ONLY — never paired with onPress)
  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      // 1. Synchronous authoritative increment
      const nextCount = countRef.current + 1;
      countRef.current = nextCount;

      // 2. Immediate React UI update (never waits for persistence or animation)
      setDisplayCount(nextCount);

      // 3. Synchronously update store + schedule non-blocking background persistence
      onIncrement();

      // 4. Spawn independent, self-cleaning floating Naam bubble (400–600ms)
      const locX = event.nativeEvent.locationX ?? 174;
      const clampedX = Math.max(-72, Math.min(72, locX - 174));
      const spawnY = 48 + (nextCount % 3) * 6;
      bubbleLayerRef.current?.spawn(mantraDevanagari, clampedX, spawnY);
    },
    [mantraDevanagari, onIncrement]
  );

  // 2 * PI * 146 / 108 ≈ 8.49px spacing per bead -> r=4.05 gives larger, rich 3D Rudraksha beads
  const size = 348;
  const center = size / 2;
  const radius = 146;

  // Derive current mala count (0..107) and lifetime total independently
  // At 108, 216, ... currentMalaCount automatically resets to 0 while lifetimeTotal keeps growing
  const currentMalaCount = displayCount % MALA_BEAD_COUNT;
  const displayRounds = Math.floor(displayCount / MALA_BEAD_COUNT);
  const progressRadius = radius - 17;
  const circumference = 2 * Math.PI * progressRadius;
  const progressRatio = currentMalaCount / MALA_BEAD_COUNT;
  const progressPercent = Math.round(progressRatio * 100);
  const strokeDashoffset = circumference * (1 - progressRatio);

  const beads = useMemo(() => {
    return Array.from({ length: MALA_BEAD_COUNT }, (_, i) => {
      const angle = (i / MALA_BEAD_COUNT) * Math.PI * 2 - Math.PI / 2;
      const deg = (angle * 180) / Math.PI + 90;
      return {
        index: i,
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
        deg,
      };
    });
  }, [center, radius]);

  const activeBeadIndex = displayCount === count ? currentBead : currentMalaCount;
  const activeRounds = displayCount === count ? completedRounds : displayRounds;
  const activeBead = beads[activeBeadIndex] || beads[0];

  const meruY = center - radius - 15.5;

  return (
    <View style={[styles.fixedOuter, { width: size, height: size }]}>
      <Pressable
        onPressIn={handlePressIn}
        pressRetentionOffset={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityRole="button"
        accessibilityLabel={`Tap to count ${mantraLabel}. Current mala ${currentMalaCount} of ${MALA_BEAD_COUNT}. Lifetime total ${displayCount}. Progress ${progressPercent} percent. ${activeRounds} malas completed.`}
        style={({ pressed }) => [styles.touchWrapper, pressed && styles.pressed]}
      >
        <View style={[styles.container, { width: size, height: size }]}>
        {/* Native-driver pulsing golden glow behind the active bead */}
        <ActiveBeadGlow x={activeBead.x} y={activeBead.y} />

        {/* Outer SVG 108-bead Rudraksha mala + deep-dark golden progress loader + Guru bead */}
        <Svg
          pointerEvents="none"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={styles.svgLayer}
        >
          <Defs>
            {/* Completed bead: rich golden-brown & antique-gold Rudraksha */}
            <RadialGradient id="rudrakshaDone" cx="34%" cy="30%" r="72%">
              <Stop offset="0%" stopColor="#F5CC7A" />
              <Stop offset="36%" stopColor="#BC782C" />
              <Stop offset="74%" stopColor="#7B3D16" />
              <Stop offset="100%" stopColor="#3B1908" />
            </RadialGradient>

            {/* Remaining bead: natural earthy golden-brown Rudraksha */}
            <RadialGradient id="rudrakshaRemaining" cx="35%" cy="32%" r="70%">
              <Stop offset="0%" stopColor={palette.isDark ? '#A68362' : '#AC8460'} />
              <Stop offset="45%" stopColor={palette.isDark ? '#6B492E' : '#734D30'} />
              <Stop offset="100%" stopColor={palette.isDark ? '#2F1C10' : '#3C2313'} />
            </RadialGradient>

            {/* Active bead: luminous antique-gold Rudraksha */}
            <RadialGradient id="rudrakshaActive" cx="34%" cy="28%" r="74%">
              <Stop offset="0%" stopColor="#FFF0B8" />
              <Stop offset="36%" stopColor="#D99838" />
              <Stop offset="74%" stopColor="#944718" />
              <Stop offset="100%" stopColor="#461B07" />
            </RadialGradient>

            {/* Metallic champagne-gold / antique-gold progress loader gradient */}
            <LinearGradient id="goldenLoaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FFF4CC" />
              <Stop offset="30%" stopColor="#EBB854" />
              <Stop offset="68%" stopColor="#C9963B" />
              <Stop offset="100%" stopColor="#8F6018" />
            </LinearGradient>

            {/* Prominent Golden Guru / Meru Bead */}
            <RadialGradient id="guruGoldBead" cx="34%" cy="30%" r="72%">
              <Stop offset="0%" stopColor="#FFF2BF" />
              <Stop offset="32%" stopColor="#EBC063" />
              <Stop offset="70%" stopColor="#B87E22" />
              <Stop offset="100%" stopColor="#694109" />
            </RadialGradient>

            <RadialGradient id="guruAura" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#F5C96B" stopOpacity={0.55} />
              <Stop offset="100%" stopColor="#F5C96B" stopOpacity={0} />
            </RadialGradient>
          </Defs>

          {/* Deep dark subtle backing band behind the golden progress loader */}
          <Circle
            cx={center}
            cy={center}
            r={progressRadius}
            fill="none"
            stroke="#160F0C"
            strokeOpacity={0.68}
            strokeWidth={11}
          />

          {/* Subtle dark incomplete track ring */}
          <Circle
            cx={center}
            cy={center}
            r={progressRadius}
            fill="none"
            stroke="#3B2B1E"
            strokeOpacity={0.55}
            strokeWidth={6}
          />

          {/* Subtle golden outer glow behind the active progress arc */}
          {progressRatio > 0 ? (
            <Circle
              cx={center}
              cy={center}
              r={progressRadius}
              fill="none"
              stroke="#E8B854"
              strokeOpacity={0.26}
              strokeWidth={11}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${center} ${center})`}
            />
          ) : null}

          {/* Crisp metallic champagne-gold clockwise progress arc */}
          {progressRatio > 0 ? (
            <Circle
              cx={center}
              cy={center}
              r={progressRadius}
              fill="none"
              stroke="url(#goldenLoaderGrad)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              transform={`rotate(-90 ${center} ${center})`}
            />
          ) : null}

          {/* Sacred knotted cotton/gold thread connecting all 108 beads */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#C9963B"
            strokeOpacity={palette.isDark ? 0.62 : 0.56}
            strokeWidth={1.7}
          />

          {/* Exact 108 Realistic Golden-Brown 3D Rudraksha Mala Beads */}
          {beads.map((b) => {
            const isDone = currentMalaCount > 0 && b.index < currentMalaCount;
            const isCurrent = b.index === activeBeadIndex;
            const r = isCurrent ? 5.05 : 4.05;
            const fillId = isCurrent
              ? 'url(#rudrakshaActive)'
              : isDone
                ? 'url(#rudrakshaDone)'
                : 'url(#rudrakshaRemaining)';

            return (
              <G key={b.index} transform={`translate(${b.x} ${b.y}) rotate(${b.deg})`}>
                <Circle cx={0.5} cy={0.75} r={r} fill="#1E0E07" fillOpacity={0.32} />
                <Circle
                  cx={0}
                  cy={0}
                  r={r}
                  fill={fillId}
                  stroke={isCurrent ? '#FFF0B8' : isDone ? '#C9963B' : '#3A2317'}
                  strokeWidth={isCurrent ? 0.9 : 0.45}
                  strokeOpacity={isCurrent ? 0.95 : isDone ? 0.65 : 0.45}
                />
                <Line
                  x1={0}
                  y1={-r * 0.8}
                  x2={0}
                  y2={r * 0.8}
                  stroke="#2B1207"
                  strokeOpacity={0.46}
                  strokeWidth={0.6}
                />
                <Line
                  x1={-r * 0.48}
                  y1={-r * 0.6}
                  x2={-r * 0.38}
                  y2={r * 0.6}
                  stroke="#2B1207"
                  strokeOpacity={0.34}
                  strokeWidth={0.48}
                />
                <Line
                  x1={r * 0.48}
                  y1={-r * 0.6}
                  x2={r * 0.38}
                  y2={r * 0.6}
                  stroke="#2B1207"
                  strokeOpacity={0.34}
                  strokeWidth={0.48}
                />
                <Circle
                  cx={-r * 0.32}
                  cy={-r * 0.3}
                  r={r * 0.22}
                  fill="#FBE2BE"
                  fillOpacity={isCurrent ? 0.65 : isDone ? 0.42 : 0.24}
                />
              </G>
            );
          })}

          {/* Prominent 3D Antique-Gold Guru / Meru Bead (separate from 108 counted beads) */}
          <G transform={`translate(${center} ${meruY})`}>
            <Circle cx={0} cy={0} r={15} fill="url(#guruAura)" />
            <Circle cx={0.8} cy={1.3} r={11.5} fill="#2A1606" fillOpacity={0.38} />
            <Circle
              cx={0}
              cy={0}
              r={11.5}
              fill="url(#guruGoldBead)"
              stroke="#7A4C10"
              strokeWidth={0.9}
            />
            <Ellipse
              cx={0}
              cy={0}
              rx={10.8}
              ry={3.6}
              fill="none"
              stroke="#8F5D14"
              strokeOpacity={0.55}
              strokeWidth={0.8}
            />
            <Path
              d="M-8.5 -4.2 Q0 -1 8.5 -4.2"
              fill="none"
              stroke="#FFF4CC"
              strokeOpacity={0.45}
              strokeWidth={0.6}
            />
            <Path
              d="M-8.5 4.2 Q0 1 8.5 4.2"
              fill="none"
              stroke="#7A4C10"
              strokeOpacity={0.45}
              strokeWidth={0.6}
            />
            <Circle cx={0} cy={0} r={1.9} fill="#FFF4CC" stroke="#8F5D14" strokeWidth={0.5} />
            <Ellipse cx={-3.6} cy={-4.3} rx={3} ry={1.8} fill="#FFF8DC" fillOpacity={0.68} />
          </G>
        </Svg>

        {/* Central Interactive Counter Medallion — Mantra INSIDE upper portion */}
        <View
          pointerEvents="none"
          style={[
            styles.centerMedallion,
            {
              backgroundColor: palette.isDark
                ? 'rgba(22, 33, 56, 0.88)'
                : 'rgba(255, 253, 247, 0.92)',
              borderColor: palette.primary,
              shadowColor: palette.isDark ? '#000' : palette.primary,
            },
          ]}
        >
          <Text
            style={[styles.mantraInside, { color: palette.primary }]}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            ॥ {mantraDevanagari} ॥
          </Text>

          <Text style={[styles.countText, { color: palette.primary }]}>{currentMalaCount}</Text>

          <Text style={[styles.tapHint, { color: palette.subtleText }]}>Tap to Jap</Text>

          <View
            style={[
              styles.progressPill,
              {
                backgroundColor: `${palette.accent}22`,
                borderColor: `${palette.accent}66`,
              },
            ]}
          >
            <Text style={[styles.progressText, { color: palette.text }]}>
              {currentMalaCount}/{MALA_BEAD_COUNT} • {progressPercent}% • Total {displayCount}
            </Text>
          </View>
        </View>

        {/* Isolated, self-cleaning Floating Glowing Golden Naam Bubbles Layer */}
        <FloatingBubbleLayer ref={bubbleLayerRef} />
      </View>
    </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  fixedOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    flexGrow: 0,
    flexShrink: 0,
    overflow: 'visible',
  },
  touchWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 176,
  },
  pressed: {
    opacity: 0.94,
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  svgLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  activeBeadGlow: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#E8A34B',
  },
  centerMedallion: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 2,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
  },
  mantraInside: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 2,
  },
  countText: {
    fontSize: 54,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    lineHeight: 58,
    height: 58,
    minWidth: 120,
    textAlign: 'center',
  },
  tapHint: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginTop: 1,
  },
  progressPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 6,
  },
  progressText: {
    fontSize: 10,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  bubblesLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'visible',
  },
  bubble: {
    position: 'absolute',
    minWidth: 112,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(26, 14, 10, 0.84)',
    borderWidth: 1,
    borderColor: '#EBB854',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F5C96B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 8,
    elevation: 6,
  },
  bubbleText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFE6A8',
    textAlign: 'center',
  },
});
