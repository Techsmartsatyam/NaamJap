import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
  type FlatList,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { MantraOption } from '../../utils/constants';

const ITEM_WIDTH = 152;
const ITEM_HEIGHT = 64;
const CHAMBER_HEIGHT = ITEM_HEIGHT + 10;
const CHAMBER_WIDTH = ITEM_WIDTH + 8;

interface NaamChamberItemProps {
  item: MantraOption;
  index: number;
  isSelected: boolean;
  scrollX: Animated.Value;
  palette: ThemePalette;
  onPressItem: (index: number, id: string) => void;
}

const NaamChamberItem = React.memo(function NaamChamberItem({
  item,
  index,
  isSelected,
  scrollX,
  palette,
  onPressItem,
}: NaamChamberItemProps) {
  const inputRange = useMemo(
    () => [(index - 1) * ITEM_WIDTH, index * ITEM_WIDTH, (index + 1) * ITEM_WIDTH],
    [index]
  );

  const scale = useMemo(
    () =>
      scrollX.interpolate({
        inputRange,
        outputRange: [0.84, 1, 0.84],
        extrapolate: 'clamp',
      }),
    [scrollX, inputRange]
  );

  const opacity = useMemo(
    () =>
      scrollX.interpolate({
        inputRange,
        outputRange: [0.46, 1, 0.46],
        extrapolate: 'clamp',
      }),
    [scrollX, inputRange]
  );

  const translateY = useMemo(
    () =>
      scrollX.interpolate({
        inputRange,
        outputRange: [3, 0, 3],
        extrapolate: 'clamp',
      }),
    [scrollX, inputRange]
  );

  const rotateY = useMemo(
    () =>
      scrollX.interpolate({
        inputRange,
        outputRange: ['14deg', '0deg', '-14deg'],
        extrapolate: 'clamp',
      }),
    [scrollX, inputRange]
  );

  const handlePress = useCallback(() => {
    onPressItem(index, item.id);
  }, [onPressItem, index, item.id]);

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={`Select ${item.label}`}
      style={styles.itemSlot}
    >
      <Animated.View
        style={[
          styles.itemCard,
          {
            opacity,
            transform: [
              { perspective: 600 },
              { scale },
              { translateY },
              { rotateY },
            ],
          },
        ]}
      >
        <Text
          style={[
            styles.devanagariText,
            {
              color: isSelected
                ? palette.isDark
                  ? '#FFF2CC'
                  : palette.primary
                : palette.isDark
                  ? palette.heroSubtext
                  : palette.text,
            },
            isSelected && styles.devanagariSelected,
          ]}
          numberOfLines={1}
        >
          {item.devanagari}
        </Text>
        <Text
          style={[
            styles.labelText,
            {
              color: isSelected
                ? palette.isDark
                  ? palette.accent
                  : palette.secondary
                : palette.subtleText,
            },
          ]}
          numberOfLines={1}
        >
          {item.label}
        </Text>
      </Animated.View>
    </Pressable>
  );
});

interface NaamChamberSliderProps {
  mantras: MantraOption[];
  activeMantraId: string;
  palette: ThemePalette;
  onSelectMantra: (mantraId: string) => void;
}

export const NaamChamberSlider = React.memo(function NaamChamberSlider({
  mantras,
  activeMantraId,
  palette,
  onSelectMantra,
}: NaamChamberSliderProps) {
  const initialWidth = Math.min(Dimensions.get('window').width - 32, 420);
  const [containerWidth, setContainerWidth] = useState(initialWidth);

  const listRef = useRef<FlatList<MantraOption> | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const lockScale = useRef(new Animated.Value(1)).current;
  const lockGlowOpacity = useRef(new Animated.Value(0.32)).current;

  const activeIndex = useMemo(() => {
    const idx = mantras.findIndex((m) => m.id === activeMantraId);
    return idx >= 0 ? idx : 0;
  }, [mantras, activeMantraId]);

  const userTargetIdRef = useRef<string | null>(null);
  const hasUserDraggedRef = useRef(false);
  const lastCenteredIdRef = useRef(activeMantraId);
  const initialIndexRef = useRef(activeIndex);

  const sidePadding = Math.max(0, (containerWidth - ITEM_WIDTH) / 2);

  const triggerLockAnimation = useCallback(() => {
    lockScale.stopAnimation();
    lockGlowOpacity.stopAnimation();
    lockScale.setValue(0.965);
    lockGlowOpacity.setValue(0.85);

    Animated.parallel([
      Animated.spring(lockScale, {
        toValue: 1,
        tension: 240,
        friction: 22,
        useNativeDriver: true,
      }),
      Animated.timing(lockGlowOpacity, {
        toValue: 0.34,
        duration: 280,
        useNativeDriver: true,
      }),
    ]).start();
  }, [lockGlowOpacity, lockScale]);

  const commitIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(mantras.length - 1, index));
      const target = mantras[clamped];
      if (!target) return;

      if (target.id !== lastCenteredIdRef.current) {
        lastCenteredIdRef.current = target.id;
        userTargetIdRef.current = target.id;
        triggerLockAnimation();
        onSelectMantra(target.id);
      }
    },
    [mantras, onSelectMantra, triggerLockAnimation]
  );

  // Clear pending user target once SQLite store catches up to the user's selection.
  // NEVER bounce back to the previous mantra while an async save is in flight.
  useEffect(() => {
    if (userTargetIdRef.current && activeMantraId === userTargetIdRef.current) {
      userTargetIdRef.current = null;
      lastCenteredIdRef.current = activeMantraId;
      return;
    }

    // Only align scroll position if the mantra was changed externally (e.g., MantraModal),
    // never during user drag and never while a user-initiated tap/swipe is still saving.
    if (
      !userTargetIdRef.current &&
      !hasUserDraggedRef.current &&
      activeMantraId !== lastCenteredIdRef.current
    ) {
      lastCenteredIdRef.current = activeMantraId;
      listRef.current?.scrollToOffset({
        offset: activeIndex * ITEM_WIDTH,
        animated: false,
      });
    }
  }, [activeIndex, activeMantraId]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const width = Math.round(event.nativeEvent.layout.width);
    if (width > 0) {
      setContainerWidth((prev) => (Math.abs(prev - width) > 1 ? width : prev));
    }
  }, []);

  const handleScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
        useNativeDriver: true,
      }),
    [scrollX]
  );

  const handleScrollBeginDrag = useCallback(() => {
    hasUserDraggedRef.current = true;
  }, []);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      // Only commit selection when this momentum end originated from an actual user drag
      if (!hasUserDraggedRef.current) return;
      hasUserDraggedRef.current = false;
      const offsetX = event.nativeEvent.contentOffset.x;
      const snappedIndex = Math.round(offsetX / ITEM_WIDTH);
      commitIndex(snappedIndex);
    },
    [commitIndex]
  );

  const handlePressItem = useCallback(
    (index: number, id: string) => {
      hasUserDraggedRef.current = false;
      listRef.current?.scrollToOffset({
        offset: index * ITEM_WIDTH,
        animated: true,
      });
      if (id !== lastCenteredIdRef.current) {
        lastCenteredIdRef.current = id;
        userTargetIdRef.current = id;
        triggerLockAnimation();
        onSelectMantra(id);
      }
    },
    [onSelectMantra, triggerLockAnimation]
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<MantraOption> | null | undefined, index: number) => ({
      length: ITEM_WIDTH,
      offset: ITEM_WIDTH * index,
      index,
    }),
    []
  );

  const keyExtractor = useCallback((item: MantraOption) => item.id, []);

  const renderItem = useCallback(
    ({ item, index }: { item: MantraOption; index: number }) => (
      <NaamChamberItem
        item={item}
        index={index}
        isSelected={item.id === activeMantraId}
        scrollX={scrollX}
        palette={palette}
        onPressItem={handlePressItem}
      />
    ),
    [activeMantraId, handlePressItem, palette, scrollX]
  );

  const chamberBg = palette.isDark
    ? 'rgba(14, 21, 38, 0.80)'
    : 'rgba(255, 251, 241, 0.94)';
  const chamberInnerBg = palette.isDark
    ? 'rgba(9, 14, 28, 0.56)'
    : 'rgba(244, 234, 212, 0.52)';
  const topDepthColor = palette.isDark
    ? 'rgba(0, 0, 0, 0.42)'
    : 'rgba(120, 74, 28, 0.12)';
  const bottomHighlightColor = palette.isDark
    ? 'rgba(240, 200, 110, 0.22)'
    : 'rgba(255, 255, 255, 0.85)';

  return (
    <View style={styles.outerWrapper} onLayout={handleLayout}>
      {/* Central Locked-In Devotional Chamber (fixed behind the horizontal carousel) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.chamberOuter,
          {
            backgroundColor: chamberBg,
            borderColor: palette.accent,
            shadowColor: palette.isDark ? '#000000' : '#8E5A22',
            transform: [{ scale: lockScale }],
          },
        ]}
      >
        {/* Subtle internal golden glow that pulses gently when a Naam locks in */}
        <Animated.View
          style={[
            styles.chamberGlow,
            {
              borderColor: palette.isDark ? '#F5CC7A' : palette.accent,
              opacity: lockGlowOpacity,
            },
          ]}
        />

        {/* Recessed inner chamber room */}
        <View
          style={[
            styles.chamberInner,
            {
              backgroundColor: chamberInnerBg,
              borderColor: palette.isDark
                ? 'rgba(235, 192, 99, 0.28)'
                : 'rgba(184, 134, 52, 0.26)',
            },
          ]}
        >
          {/* Subtle top inner shadow edge */}
          <View style={[styles.depthEdgeTop, { backgroundColor: topDepthColor }]} />
          {/* Subtle bottom inner highlight edge */}
          <View style={[styles.depthEdgeBottom, { backgroundColor: bottomHighlightColor }]} />
        </View>

        {/* Refined minimal corner accents */}
        <View
          style={[styles.cornerTick, styles.cornerTL, { borderColor: palette.accent }]}
        />
        <View
          style={[styles.cornerTick, styles.cornerTR, { borderColor: palette.accent }]}
        />
        <View
          style={[styles.cornerTick, styles.cornerBL, { borderColor: palette.accent }]}
        />
        <View
          style={[styles.cornerTick, styles.cornerBR, { borderColor: palette.accent }]}
        />
      </Animated.View>

      {/* Smooth Snapping Horizontal Naam Carousel */}
      <Animated.FlatList
        ref={listRef}
        data={mantras}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_WIDTH}
        snapToAlignment="start"
        decelerationRate="fast"
        disableIntervalMomentum
        keyExtractor={keyExtractor}
        getItemLayout={getItemLayout}
        initialScrollIndex={initialIndexRef.current}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: sidePadding }}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={handleScrollBeginDrag}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.list}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  outerWrapper: {
    width: '100%',
    height: CHAMBER_HEIGHT + 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  chamberOuter: {
    position: 'absolute',
    width: CHAMBER_WIDTH,
    height: CHAMBER_HEIGHT,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  chamberGlow: {
    position: 'absolute',
    top: -2,
    right: -2,
    bottom: -2,
    left: -2,
    borderRadius: 22,
    borderWidth: 2,
  },
  chamberInner: {
    width: CHAMBER_WIDTH - 10,
    height: CHAMBER_HEIGHT - 10,
    borderRadius: 15,
    borderWidth: 1,
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  depthEdgeTop: {
    width: '100%',
    height: 6,
  },
  depthEdgeBottom: {
    width: '100%',
    height: 2,
  },
  cornerTick: {
    position: 'absolute',
    width: 9,
    height: 9,
  },
  cornerTL: {
    top: 4,
    left: 4,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: 4,
    right: 4,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: 4,
    left: 4,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: 4,
    right: 4,
    borderBottomWidth: 1.5,
    borderRightWidth: 1.5,
    borderBottomRightRadius: 6,
  },
  list: {
    width: '100%',
    flexGrow: 0,
  },
  itemSlot: {
    width: ITEM_WIDTH,
    height: CHAMBER_HEIGHT + 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemCard: {
    width: ITEM_WIDTH - 8,
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  devanagariText: {
    fontSize: 16.5,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  devanagariSelected: {
    fontSize: 17.5,
  },
  labelText: {
    fontSize: 10.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: 0.3,
  },
});
