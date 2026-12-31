import { Tabs, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { DevotionalTabBar } from '../src/components/navigation/DevotionalTabBar';
import { useAuthStore } from '../src/features/auth/authStore';
import { useJapStore } from '../src/features/jap/japStore';
import { useThemeStore } from '../src/theme/themeStore';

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
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            headerTitle: 'Radha Naam',
          }}
        />
        <Tabs.Screen
          name="jap/index"
          options={{
            title: 'Naam Jap',
            headerTitle: 'Digital Naam Jap',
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
        <Tabs.Screen name="auth/mobile-login" options={{ headerShown: false }} />
        <Tabs.Screen name="auth/verify-otp" options={{ headerShown: false }} />
      </Tabs>
    </>
  );
}
