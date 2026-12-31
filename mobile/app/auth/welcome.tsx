import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useThemeStore } from '../../src/theme/themeStore';

const TEMPLE_IMAGE = require('../../assets/images/temple-vrindavan.jpg');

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
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.bannerWrap}>
          <ImageBackground
            source={TEMPLE_IMAGE}
            resizeMode="cover"
            style={styles.banner}
            imageStyle={styles.bannerRadius}
          >
            <View style={styles.bannerOverlay}>
              <View style={styles.iconCircle}>
                <Ionicons name="flower" size={38} color="#F2C272" />
              </View>
              <Text style={styles.brandTitle}>श्री राधा नाम</Text>
              <Text style={styles.brandSubtitle}>
                Digital Naam Jap &amp; Spiritual Knowledge Platform
              </Text>
            </View>
          </ImageBackground>
        </View>

        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.welcomeHeading, { color: palette.primary }]}>राधे राधे</Text>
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
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    gap: 20,
  },
  bannerWrap: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 4,
  },
  banner: { width: '100%', height: 220, justifyContent: 'center' },
  bannerRadius: { borderRadius: 24 },
  bannerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(46, 20, 24, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 6,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: '#F2C272',
    backgroundColor: 'rgba(56, 23, 28, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  brandTitle: { fontSize: 28, fontWeight: '700', color: '#FFF8E7' },
  brandSubtitle: { fontSize: 12, color: '#F2E5D5', textAlign: 'center' },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  welcomeHeading: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  welcomeBody: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 4 },
  primaryBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '700' },
  guestBtn: { paddingVertical: 10, alignItems: 'center' },
  guestBtnText: { fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.85 },
});
