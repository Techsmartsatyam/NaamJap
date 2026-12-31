import { Tabs, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { DevotionalTabBar } from '../src/components/navigation/DevotionalTabBar';
import { useAuthStore } from '../src/features/auth/authStore';
import { theme } from '../src/theme/theme';
import { useJapStore } from '../src/features/jap/japStore';
import { useThemeStore } from '../src/theme/themeStore';

function HomeIcon({ color, size = 22 }: { color?: ColorValue | null; size?: number }) {
  const strokeColor = typeof color === 'string' ? color : theme.colors.subtleText;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z"
        stroke={strokeColor}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function MalaIcon({ color, size = 22 }: { color?: ColorValue | null; size?: number }) {
  const strokeColor = typeof color === 'string' ? color : theme.colors.subtleText;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="7.5" stroke={strokeColor} strokeWidth={1.8} strokeDasharray="2.5 2.5" />
      <Circle cx="12" cy="4" r="2" fill={strokeColor} />
    </Svg>
  );
}

function SettingsIcon({ color, size = 22 }: { color?: ColorValue | null; size?: number }) {
  const strokeColor = typeof color === 'string' ? color : theme.colors.subtleText;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3.2" stroke={strokeColor} strokeWidth={1.8} />
      <Path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke={strokeColor}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const initialize = useJapStore((s) => s.initialize);
  const loadTheme = useThemeStore((s) => s.loadTheme);
  const palette = useThemeStore((s) => s.palette);
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const authStatus = useAuthStore((s) => s.status);

  useEffect(() => {
    void initialize();
    void loadTheme();
    void restoreSession();
  }, [initialize, loadTheme, restoreSession]);

  useEffect(() => {
    if (authStatus === 'unauthenticated' && !pathname.startsWith('/auth')) {
      router.replace('/auth/welcome');
    }
  }, [authStatus, pathname, router]);

  return (
    <>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <Tabs
        tabBar={(props) =>
          pathname.startsWith('/auth') ? null : <DevotionalTabBar {...props} />
        }
        screenOptions={{
          headerStyle: { backgroundColor: palette.background },
          headerTintColor: palette.primary,
          headerTitleStyle: { fontWeight: '700', fontSize: 19 },
          headerShadowVisible: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            headerTitle: 'Radha Naam',
            tabBarIcon: ({ color }) => <HomeIcon color={color} />,
          }}
        />
        <Tabs.Screen
          name="jap/index"
          options={{
            title: 'Naam Jap',
            headerTitle: 'Digital Naam Jap',
            tabBarIcon: ({ color }) => <MalaIcon color={color} />,
          }}
        />
        <Tabs.Screen
          name="granth/index"
          options={{
            title: 'Granth',
            headerTitle: 'Granth Library',
          }}
        />
        <Tabs.Screen
          name="granth/[id]"
          options={{
            title: 'Reader',
            headerTitle: 'Granth Reader',
          }}
        />
        <Tabs.Screen
          name="ai/index"
          options={{
            title: 'AI',
            headerTitle: 'Spiritual AI',
          }}
        />
        <Tabs.Screen
          name="profile/index"
          options={{
            title: 'Profile',
            headerTitle: 'Profile & More',
          }}
        />
        <Tabs.Screen
          name="settings/index"
          options={{
            title: 'Settings',
            headerTitle: 'Settings',
            tabBarIcon: ({ color }) => <SettingsIcon color={color} />,
          }}
        />
        <Tabs.Screen name="more/analytics" options={{ headerTitle: 'Analytics' }} />
        <Tabs.Screen name="more/sankalp" options={{ headerTitle: 'Sankalp' }} />
        <Tabs.Screen name="more/journal" options={{ headerTitle: 'Journal' }} />
        <Tabs.Screen name="more/reminders" options={{ headerTitle: 'Reminders' }} />
        <Tabs.Screen name="more/audio" options={{ headerTitle: 'Audio Library' }} />
        <Tabs.Screen name="more/panchang" options={{ headerTitle: 'Panchang' }} />
        <Tabs.Screen name="more/groups" options={{ headerTitle: 'Collective Jap' }} />
        <Tabs.Screen name="more/quiz" options={{ headerTitle: 'Spiritual Quiz' }} />
        <Tabs.Screen name="more/search" options={{ headerTitle: 'Granth Search' }} />
        <Tabs.Screen name="more/admin" options={{ headerTitle: 'Admin' }} />
        <Tabs.Screen name="auth/welcome" options={{ headerShown: false }} />
        <Tabs.Screen name="auth/login" options={{ headerShown: false }} />
        <Tabs.Screen name="auth/signup" options={{ headerShown: false }} />
      </Tabs>
    </>
  );
}
