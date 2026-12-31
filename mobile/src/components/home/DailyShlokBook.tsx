import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Verse } from '../../types';

interface DailyShlokBookProps {
  verse: Verse;
  granthTitle: string;
  onReadMore: () => void;
}

export function DailyShlokBook({ verse, granthTitle, onReadMore }: DailyShlokBookProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, translateY]);

  return (
    <Animated.View
      style={[
        styles.outerCover,
        { opacity: fadeAnim, transform: [{ translateY }] },
      ]}
    >
      {/* Stacked parchment page edge layers for realistic book depth */}
      <View style={styles.pageStackOuter}>
        <View style={styles.pageStackInner}>
          <View style={styles.openBook}>
            {/* Subtle vertical center fold crease to suggest two open pages */}
            <View pointerEvents="none" style={styles.centerSpineShadowLeft} />
            <View pointerEvents="none" style={styles.centerSpineCrease} />
            <View pointerEvents="none" style={styles.centerSpineShadowRight} />

            {/* Ornamental golden inner border */}
            <View style={styles.goldFrame}>
              {/* Four ornamental corner brackets */}
              <View pointerEvents="none" style={[styles.corner, styles.cornerTL]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerTR]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerBL]} />
              <View pointerEvents="none" style={[styles.corner, styles.cornerBR]} />

              {/* Top decorative label */}
              <View style={styles.topLabelRow}>
                <View style={styles.ornamentLine} />
                <Ionicons name="flower-outline" size={14} color="#B8842E" />
                <Text style={styles.topLabel}>आज का दिव्य श्लोक</Text>
                <Ionicons name="flower-outline" size={14} color="#B8842E" />
                <View style={styles.ornamentLine} />
              </View>

              {/* Sanskrit Shlok */}
              {verse.sanskrit ? (
                <Text style={styles.sanskrit}>{verse.sanskrit}</Text>
              ) : null}

              {/* Subtle center ornament */}
              <View style={styles.midDividerRow}>
                <View style={styles.midRule} />
                <Text style={styles.midDiamond}>❖</Text>
                <View style={styles.midRule} />
              </View>

              {/* Hindi Meaning */}
              <Text style={styles.hindiMeaning}>{verse.hindiMeaning}</Text>

              {/* Scripture reference & Read More action */}
              <View style={styles.footer}>
                <View style={styles.refBlock}>
                  <Text style={styles.granthTitle} numberOfLines={1}>
                    {granthTitle}
                  </Text>
                  <Text style={styles.sourceRef} numberOfLines={1}>
                    {verse.sourceEdition}
                  </Text>
                </View>

                <Pressable
                  onPress={onReadMore}
                  accessibilityRole="button"
                  accessibilityLabel="पूरा अर्थ पढ़ें"
                  style={({ pressed }) => [styles.readMoreBtn, pressed && styles.readMorePressed]}
                >
                  <Text style={styles.readMoreText}>पूरा अर्थ पढ़ें</Text>
                  <Ionicons name="arrow-forward" size={13} color="#FFF8E7" />
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Small bottom bookmark ribbon peeking out from center fold */}
      <View pointerEvents="none" style={styles.ribbonWrap}>
        <View style={styles.ribbon} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outerCover: {
    backgroundColor: '#5B222A', // Traditional deep maroon cloth cover
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingTop: 6,
    paddingBottom: 9,
    elevation: 6,
    shadowColor: '#2B1612',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
  },
  pageStackOuter: {
    backgroundColor: '#E5D3B3',
    borderRadius: 11,
    paddingHorizontal: 3,
    paddingBottom: 3,
  },
  pageStackInner: {
    backgroundColor: '#EFE1C6',
    borderRadius: 10,
    paddingHorizontal: 3,
    paddingBottom: 2,
  },
  openBook: {
    backgroundColor: '#FDF5E2', // Warm ivory parchment
    borderRadius: 9,
    overflow: 'hidden',
    position: 'relative',
  },
  // Center spine fold shading
  centerSpineCrease: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    marginLeft: -0.5,
    backgroundColor: 'rgba(130, 92, 46, 0.14)',
  },
  centerSpineShadowLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: '50%',
    width: 14,
    backgroundColor: 'rgba(130, 92, 46, 0.04)',
  },
  centerSpineShadowRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 14,
    backgroundColor: 'rgba(130, 92, 46, 0.03)',
  },
  goldFrame: {
    margin: 7,
    borderWidth: 1,
    borderColor: '#C9963B',
    borderRadius: 6,
    paddingVertical: 14,
    paddingHorizontal: 14,
    position: 'relative',
    gap: 10,
  },
  corner: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: '#9E6E22',
  },
  cornerTL: {
    top: 3,
    left: 3,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    top: 3,
    right: 3,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    bottom: 3,
    left: 3,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    bottom: 3,
    right: 3,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  topLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ornamentLine: {
    flex: 1,
    maxWidth: 36,
    height: 1,
    backgroundColor: '#C9963B',
    opacity: 0.65,
  },
  topLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7A2E37',
    letterSpacing: 0.5,
  },
  sanskrit: {
    fontSize: 16,
    fontWeight: '700',
    color: '#63212A',
    textAlign: 'center',
    lineHeight: 26,
    paddingHorizontal: 4,
  },
  midDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 28,
  },
  midRule: {
    flex: 1,
    height: 1,
    backgroundColor: '#C9963B',
    opacity: 0.45,
  },
  midDiamond: {
    fontSize: 11,
    color: '#B8842E',
  },
  hindiMeaning: {
    fontSize: 13.5,
    color: '#3D2B22',
    textAlign: 'center',
    lineHeight: 21,
  },
  footer: {
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201, 150, 59, 0.35)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  refBlock: {
    flex: 1,
  },
  granthTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#63212A',
  },
  sourceRef: {
    fontSize: 10.5,
    color: '#6B5644',
    marginTop: 1,
  },
  readMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#7A2E37',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#C9963B',
  },
  readMorePressed: {
    opacity: 0.85,
  },
  readMoreText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFF8E7',
  },
  ribbonWrap: {
    position: 'absolute',
    bottom: -7,
    left: '50%',
    marginLeft: -8,
  },
  ribbon: {
    width: 16,
    height: 14,
    backgroundColor: '#8E2F3B',
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#C9963B',
  },
});
