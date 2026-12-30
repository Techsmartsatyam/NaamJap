import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { useJapStore } from '../src/features/jap/japStore';
import { theme } from '../src/theme/theme';

export default function RootLayout() {
  const initialize = useJapStore((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <>
      <StatusBar style="dark" />
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.ivory },
          headerTintColor: theme.colors.maroon,
          headerTitleStyle: { fontWeight: '700' },
          tabBarStyle: {
            backgroundColor: theme.colors.ivoryCard,
            borderTopColor: theme.colors.border,
          },
          tabBarActiveTintColor: theme.colors.maroon,
          tabBarInactiveTintColor: theme.colors.subtleText,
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
          name="settings/index"
          options={{
            title: 'Settings',
            headerTitle: 'Settings',
          }}
        />
      </Tabs>
    </>
  );
}
