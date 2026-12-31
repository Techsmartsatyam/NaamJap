import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { LotusDivider } from '../../src/components/artwork/DevotionalArtwork';
import { DevotionalCard } from '../../src/components/ui/DevotionalCard';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useJapStore } from '../../src/features/jap/japStore';
import { theme } from '../../src/theme/theme';
import { useThemeStore } from '../../src/theme/themeStore';

export default function SettingsScreen() {
  const router = useRouter();
  const { hapticsEnabled, toggleHaptics, initialized, error } = useJapStore();
  const { palette } = useThemeStore();
  const { status: authStatus, user, logout } = useAuthStore();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: palette.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Account */}
      <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
        <Text style={[styles.title, { color: palette.primary }]}>Account</Text>
        {authStatus === 'authenticated' ? (
          <View style={styles.row}>
            <View style={styles.textCol}>
              <Text style={[styles.subtitle, { color: palette.text, fontWeight: '600' }]}>
                {user?.name || 'Signed-in Devotee'}
              </Text>
              {user?.email ? (
                <Text style={[styles.subtitle, { color: palette.subtleText }]}>{user.email}</Text>
              ) : null}
            </View>
            <Pressable
              onPress={() => void logout()}
              style={[styles.authBtn, { borderColor: palette.primary }]}
            >
              <Text style={[styles.authBtnText, { color: palette.primary }]}>Logout</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.row}>
            <Text style={[styles.subtitle, { color: palette.subtleText, flex: 1 }]}>
              Guest Mode (local SQLite only)
            </Text>
            <Pressable
              onPress={() => router.push('/auth/login')}
              style={[styles.authBtn, { borderColor: palette.primary }]}
            >
              <Text style={[styles.authBtnText, { color: palette.primary }]}>Login</Text>
            </Pressable>
          </View>
        )}
      </View>

      <Text style={styles.sectionLabel}>PREFERENCES</Text>
      <DevotionalCard>
        <View style={styles.row}>
          <View style={styles.textCol}>
            <Text style={[styles.title, { color: palette.primary }]}>Haptic Feedback</Text>
            <Text style={[styles.subtitle, { color: palette.subtleText }]}>
              Gentle vibration on each Jap tap and stronger feedback on 108-bead completion.
            </Text>
          </View>
          <Switch
            value={hapticsEnabled}
            onValueChange={toggleHaptics}
            accessibilityLabel="Toggle haptic feedback"
            trackColor={{ false: palette.border, true: palette.secondary }}
            thumbColor={palette.card}
          />
        </View>
      </DevotionalCard>

      <LotusDivider />

      <Text style={styles.sectionLabel}>STORAGE & DEVICE</Text>
      <DevotionalCard>
        <View style={styles.statusHeader}>
          <Text style={[styles.title, { color: palette.primary }]}>Offline SQLite Storage</Text>
          <View
            style={[
              styles.badge,
              error ? styles.badgeError : initialized ? styles.badgeOk : styles.badgeLoading,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                error
                  ? styles.badgeTextError
                  : initialized
                    ? styles.badgeTextOk
                    : styles.badgeTextLoading,
              ]}
            >
              {error ? 'Error' : initialized ? 'Active' : 'Loading'}
            </Text>
          </View>
        </View>
        <Text style={[styles.subtitle, { color: palette.subtleText }]}>
          {initialized
            ? error
              ? `Storage error: ${error}`
              : 'Local database is initialized and saving your Jaap progress automatically.'
            : 'Initializing local SQLite database...'}
        </Text>
      </DevotionalCard>

      <Text style={styles.sectionLabel}>UPCOMING HARDWARE</Text>
      <DevotionalCard>
        <Text style={[styles.title, { color: palette.primary }]}>Hardware Volume Button</Text>
        <Text style={[styles.subtitle, { color: palette.subtleText }]}>
          Planned for a later phase. Physical Android volume-button counting requires a custom
          Kotlin Expo native module and development build.
        </Text>
      </DevotionalCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: theme.colors.subtleText,
    marginTop: theme.spacing.sm,
    marginLeft: 4,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  textCol: {
    flex: 1,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  badgeOk: {
    backgroundColor: '#E6F2EF',
  },
  badgeError: {
    backgroundColor: '#FDEDEC',
  },
  badgeLoading: {
    backgroundColor: '#FEF5E7',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextOk: {
    color: theme.colors.peacockGreen,
  },
  badgeTextError: {
    color: theme.colors.danger,
  },
  badgeTextLoading: {
    color: theme.colors.saffron,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  authBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  authBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
