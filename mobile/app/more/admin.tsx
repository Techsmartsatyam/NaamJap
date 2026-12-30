import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useThemeStore } from '../../src/theme/themeStore';

export default function AdminScreen() {
  const palette = useThemeStore((s) => s.palette);
  const { user } = useAuthStore();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
    >
      <Text style={[styles.title, { color: palette.primary }]}>Admin Dashboard</Text>
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        {user?.role === 'admin' ? (
          <Text style={{ color: palette.secondary, fontWeight: '600' }}>
            Admin role verified. Use the web Admin Dashboard for full content CRUD and audit logs.
          </Text>
        ) : (
          <Text style={{ color: palette.subtleText, fontSize: 13 }}>
            Administrative access is restricted to accounts with the `admin` role.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16 },
});
