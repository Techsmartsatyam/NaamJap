import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { THEMES, THEME_IDS, type ThemeId } from '../../theme/colors';

interface JapThemeModalProps {
  visible: boolean;
  currentThemeId: ThemeId;
  onApply: (themeId: ThemeId) => void;
  onCancel: () => void;
}

export function JapThemeModal({
  visible,
  currentThemeId,
  onApply,
  onCancel,
}: JapThemeModalProps) {
  const [pendingId, setPendingId] = useState<ThemeId>(currentThemeId);

  useEffect(() => {
    if (visible) {
      setPendingId(currentThemeId);
    }
  }, [visible, currentThemeId]);

  const preview = THEMES[pendingId];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: preview.background, borderColor: preview.border },
          ]}
        >
          {/* Sheet Header */}
          <View style={[styles.header, { borderBottomColor: preview.border }]}>
            <View style={styles.headerText}>
              <Text style={[styles.title, { color: preview.primary }]}>थीम चुनें</Text>
              <Text style={[styles.subtitle, { color: preview.subtleText }]}>
                Preview applies only to Digital Naam Jap
              </Text>
            </View>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel theme selection"
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={preview.text} />
            </Pressable>
          </View>

          {/* Live Preview Strip (inside modal only) */}
          <View
            style={[
              styles.previewStrip,
              { backgroundColor: preview.card, borderColor: preview.accent },
            ]}
          >
            <View style={styles.previewLeft}>
              <View style={[styles.previewCircle, { borderColor: preview.primary }]}>
                <Text style={[styles.previewCount, { color: preview.primary }]}>108</Text>
              </View>
              <View style={styles.previewInfo}>
                <Text style={[styles.previewName, { color: preview.text }]}>{preview.name}</Text>
                <Text style={[styles.previewSub, { color: preview.subtleText }]}>
                  {preview.subtitle}
                </Text>
              </View>
            </View>
            <View
              style={[
                styles.previewBadge,
                { backgroundColor: `${preview.accent}24`, borderColor: preview.accent },
              ]}
            >
              <Text style={[styles.previewBadgeText, { color: preview.primary }]}>Preview</Text>
            </View>
          </View>

          {/* 15 Approved Themes 2-Column Grid */}
          <ScrollView
            style={styles.gridScroll}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          >
            {THEME_IDS.map((id) => {
              const item = THEMES[id];
              const isSelected = pendingId === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => setPendingId(id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${item.name} theme`}
                  style={[
                    styles.tile,
                    {
                      backgroundColor: item.card,
                      borderColor: isSelected ? preview.primary : item.border,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                >
                  <View style={styles.tileTop}>
                    <View style={styles.dualSwatch}>
                      <View style={[styles.dot, { backgroundColor: item.primary }]} />
                      <View
                        style={[
                          styles.dot,
                          styles.dotOverlap,
                          { backgroundColor: item.accent, borderColor: item.card },
                        ]}
                      />
                    </View>
                    {isSelected ? (
                      <Ionicons name="checkmark-circle" size={18} color={item.primary} />
                    ) : null}
                  </View>
                  <Text style={[styles.tileName, { color: item.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.tileSub, { color: item.subtleText }]} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Footer Actions */}
          <View style={[styles.footer, { borderTopColor: preview.border }]}>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              style={[
                styles.cancelBtn,
                { borderColor: preview.border, backgroundColor: preview.card },
              ]}
            >
              <Text style={[styles.cancelText, { color: preview.text }]}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => onApply(pendingId)}
              accessibilityRole="button"
              accessibilityLabel="Apply theme"
              style={[styles.applyBtn, { backgroundColor: preview.primary }]}
            >
              <Text style={[styles.applyText, { color: preview.heroText }]}>Apply</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1.5,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  previewStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  previewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  previewCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCount: {
    fontSize: 14,
    fontWeight: '700',
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    fontSize: 14,
    fontWeight: '700',
  },
  previewSub: {
    fontSize: 11,
    marginTop: 1,
  },
  previewBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  previewBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  gridScroll: {
    marginTop: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  tile: {
    width: '48%',
    padding: 12,
    borderRadius: 14,
    gap: 4,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  dualSwatch: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  dotOverlap: {
    marginLeft: -6,
    borderWidth: 1.5,
  },
  tileName: {
    fontSize: 13,
    fontWeight: '700',
  },
  tileSub: {
    fontSize: 10.5,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  applyBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  applyText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
