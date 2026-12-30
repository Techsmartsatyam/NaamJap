import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useThemeStore } from '../../src/theme/themeStore';

const MORE_ITEMS = [
  { route: '/more/analytics', label: 'Analytics', icon: 'bar-chart-outline' as const },
  { route: '/more/sankalp', label: 'Sankalp', icon: 'flag-outline' as const },
  { route: '/more/journal', label: 'Journal', icon: 'book-outline' as const },
  { route: '/more/reminders', label: 'Reminders', icon: 'notifications-outline' as const },
  { route: '/more/audio', label: 'Audio Library', icon: 'musical-notes-outline' as const },
  { route: '/more/panchang', label: 'Panchang', icon: 'calendar-outline' as const },
  { route: '/more/groups', label: 'Collective Jap', icon: 'people-outline' as const },
  { route: '/more/quiz', label: 'Spiritual Quiz', icon: 'help-circle-outline' as const },
  { route: '/more/search', label: 'Granth Search', icon: 'search-outline' as const },
  { route: '/more/admin', label: 'Admin', icon: 'shield-checkmark-outline' as const },
  { route: '/settings', label: 'Settings & Theme', icon: 'settings-outline' as const },
];

export default function ProfileScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const { status, user, logout, syncCurrentJapToAccount } = useAuthStore();

  const handleSync = async () => {
    if (status !== 'authenticated') {
      router.push('/auth/login');
      return;
    }
    const res = await syncCurrentJapToAccount();
    Alert.alert(res.ok ? 'Synced' : 'Sync Notice', res.message);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.cardTitle, { color: palette.primary }]}>Account &amp; Sync</Text>
        {status === 'authenticated' ? (
          <>
            <Text style={{ color: palette.text, fontWeight: '600', fontSize: 15 }}>
              {user?.name || 'Signed-in Devotee'}
            </Text>
            {user?.email ? (
              <Text style={{ color: palette.subtleText, fontSize: 12 }}>{user.email}</Text>
            ) : null}
            <View style={styles.btnRow}>
              <Pressable
                onPress={() => void handleSync()}
                style={[styles.btn, { backgroundColor: palette.secondary }]}
              >
                <Text style={styles.btnText}>Sync Jap Records</Text>
              </Pressable>
              <Pressable
                onPress={() => void logout()}
                style={[styles.btnOutline, { borderColor: palette.primary }]}
              >
                <Text style={{ color: palette.primary, fontWeight: '600', fontSize: 13 }}>
                  Logout
                </Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={{ color: palette.subtleText, fontSize: 13 }}>
              Guest Mode (local SQLite). Sign in to sync your Jap records across web and mobile.
            </Text>
            <View style={styles.btnRow}>
              <Pressable
                onPress={() => router.push('/auth/login')}
                style={[styles.btn, { backgroundColor: palette.primary }]}
              >
                <Text style={styles.btnText}>Login</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/auth/signup')}
                style={[styles.btnOutline, { borderColor: palette.primary }]}
              >
                <Text style={{ color: palette.primary, fontWeight: '600', fontSize: 13 }}>
                  Sign Up
                </Text>
              </Pressable>
            </View>
          </>
        )}
      </View>

      <Text style={[styles.sectionTitle, { color: palette.primary }]}>All Features</Text>
      <View style={styles.grid}>
        {MORE_ITEMS.map((item) => (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route as never)}
            style={[styles.gridItem, { backgroundColor: palette.card, borderColor: palette.border }]}
          >
            <Ionicons name={item.icon} size={22} color={palette.primary} />
            <Text style={[styles.gridLabel, { color: palette.text }]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 28 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  btn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  btnText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  btnOutline: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridItem: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
    alignItems: 'flex-start',
  },
  gridLabel: { fontSize: 13, fontWeight: '600' },
});
