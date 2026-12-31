import { Tabs, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { LoginReminderModal } from '../src/components/auth/LoginReminderModal';
import { DevotionalTabBar } from '../src/components/navigation/DevotionalTabBar';
import { useAuthStore } from '../src/features/auth/authStore';
import { useJapStore } from '../src/features/jap/japStore';
import { useThemeStore } from '../src/theme/themeStore';
import { API_BASE_URL } from '../src/utils/constants';

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const initialize = useJapStore((s) => s.initialize);
  const loadTheme = useThemeStore((s) => s.loadTheme);
  const palette = useThemeStore((s) => s.palette);
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const authStatus = useAuthStore((s) => s.status);
  const authSubmitting = useAuthStore((s) => s.submitting);
  const reminderNextShowAt = useAuthStore((s) => s.reminderNextShowAt);
  const dismissLoginReminder = useAuthStore((s) => s.dismissLoginReminder);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    void initialize();
    void loadTheme();
    void restoreSession();
  }, [initialize, loadTheme, restoreSession]);

  // Temporary development-only API connectivity check (GET /health)
  useEffect(() => {
    if (!__DEV__) return;
    const healthUrl = `${API_BASE_URL}/health`;
    console.log(`[API Health Check] Testing ${healthUrl}`);
    fetch(healthUrl)
      .then(async (res) => {
        const text = await res.text();
        console.log(`[API Health Check] Status: ${res.status} ${res.statusText}`);
        console.log(`[API Health Check] Response: ${text}`);
      })
      .catch((err) => {
        console.log(
          `[API Health Check] Failed: ${err instanceof Error ? err.message : String(err)}`
        );
      });
  }, []);

  // Periodic 15-minute reminder timer (single instance, cleaned up cleanly)
  useEffect(() => {
    if (authStatus === 'loading' || authStatus === 'authenticated') return;
    if (reminderNextShowAt === null) return;

    const delay = reminderNextShowAt - Date.now();
    if (delay <= 0) {
      setNowMs(Date.now());
      return;
    }

    const timer = setTimeout(() => {
      setNowMs(Date.now());
    }, delay);

    return () => clearTimeout(timer);
  }, [authStatus, reminderNextShowAt]);

  // Re-evaluate reminder when returning from background to foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        setNowMs(Date.now());
      }
    });
    return () => sub.remove();
  }, []);

  const isReminderDue = reminderNextShowAt === null || nowMs >= reminderNextShowAt;
  const shouldShowLoginReminder =
    authStatus !== 'loading' &&
    authStatus !== 'authenticated' &&
    !authSubmitting &&
    isReminderDue &&
    !pathname.startsWith('/auth');

  const handleReminderLogin = () => {
    dismissLoginReminder();
    router.push('/auth/mobile-login');
  };

  const handleReminderDismiss = () => {
    void continueAsGuest();
  };

  return (
    <>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <LoginReminderModal
        visible={shouldShowLoginReminder}
        onLogin={handleReminderLogin}
        onDismiss={handleReminderDismiss}
      />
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
