import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useThemeStore } from '../../src/theme/themeStore';

export default function WelcomeScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const { continueAsGuest } = useAuthStore();

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.content}>
        <View style={styles.brandBlock}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: `${palette.primary}15`, borderColor: palette.primary },
            ]}
          >
            <Ionicons name="flower" size={44} color={palette.primary} />
          </View>
          <Text style={[styles.title, { color: palette.primary }]}>Radha Naam</Text>
          <Text style={[styles.subtitle, { color: palette.subtleText }]}>
            Digital Naam Jap &amp; Spiritual Knowledge Platform
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.welcomeHeading, { color: palette.text }]}>Radhe Radhe</Text>
          <Text style={[styles.welcomeBody, { color: palette.subtleText }]}>
            Sign in to save your Jap records across devices, or continue as a Guest for peaceful
            offline Naam Jap.
          </Text>

          <Pressable
            onPress={() => router.push('/auth/login')}
            style={({ pressed }) => [
              styles.primaryBtn,
              { backgroundColor: palette.primary },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: palette.heroText }]}>Login</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/auth/mobile-login')}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { borderColor: palette.secondary, backgroundColor: palette.card },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: palette.secondary }]}>
              Login with Mobile OTP
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/auth/signup')}
            style={({ pressed }) => [
              styles.secondaryBtn,
              { borderColor: palette.primary, backgroundColor: palette.card },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: palette.primary }]}>
              Create Account
            </Text>
          </Pressable>

          <Pressable
            onPress={() => void handleGuest()}
            style={({ pressed }) => [styles.guestBtn, pressed && styles.pressed]}
          >
            <Text style={[styles.guestBtnText, { color: palette.secondary }]}>
              Continue as Guest (Skip)
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    gap: 28,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  welcomeHeading: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  welcomeBody: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginBottom: 6,
  },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  guestBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  guestBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.85,
  },
});
