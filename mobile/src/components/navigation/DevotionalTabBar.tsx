import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeStore } from '../../theme/themeStore';

interface TabBarProps {
  state: {
    index: number;
    routes: Array<{ key: string; name: string }>;
  };
  descriptors: Record<string, { options: { title?: string } }>;
  navigation?: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
    navigate: (name: string) => void;
  };
  navigateToTab?: (routeKey: string) => void;
  emitter?: {
    emit: (event: { type: 'tabPress'; target: string; canPreventDefault: true }) => {
      defaultPrevented: boolean;
    };
  };
}

const TAB_ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap; label: string }> = {
  index: { active: 'home', inactive: 'home-outline', label: 'Home' },
  'jap/index': { active: 'flower', inactive: 'flower-outline', label: 'Naam Jap' },
  'granth/index': { active: 'book', inactive: 'book-outline', label: 'Granth' },
  'ai/index': { active: 'sparkles', inactive: 'sparkles-outline', label: 'AI' },
  'profile/index': { active: 'person', inactive: 'person-outline', label: 'Profile' },
};

const VISIBLE_TABS = new Set(Object.keys(TAB_ICONS));

export function DevotionalTabBar({
  state,
  descriptors,
  navigation,
  navigateToTab,
  emitter,
}: TabBarProps) {
  const insets = useSafeAreaInsets();
  const palette = useThemeStore((s) => s.palette);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.card,
          borderTopColor: palette.border,
          paddingBottom: Math.max(insets.bottom, 10),
        },
      ]}
    >
      {state.routes
        .filter((route) => VISIBLE_TABS.has(route.name))
        .map((route) => {
          const index = state.routes.findIndex((r) => r.key === route.key);
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const meta = TAB_ICONS[route.name] || {
          active: 'ellipse',
          inactive: 'ellipse-outline',
          label: options.title || route.name,
        };

        const onPress = () => {
          const event = (emitter || navigation)?.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event?.defaultPrevented) {
            if (navigateToTab) {
              navigateToTab(route.key);
            } else {
              navigation?.navigate(route.name);
            }
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={meta.label}
            onPress={onPress}
            style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
          >
            <View
              style={[
                styles.iconPill,
                isFocused && { backgroundColor: `${palette.primary}18` },
              ]}
            >
              <Ionicons
                name={isFocused ? meta.active : meta.inactive}
                size={22}
                color={isFocused ? palette.primary : palette.subtleText}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: isFocused ? palette.primary : palette.subtleText,
                  fontWeight: isFocused ? '700' : '500',
                },
              ]}
            >
              {meta.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 8,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.75,
  },
  iconPill: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 999,
  },
  label: {
    fontSize: 11,
  },
});
