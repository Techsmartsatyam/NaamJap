import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/features/auth/authStore';
import { signInWithGoogle } from '../../src/services/googleAuth';
import { useThemeStore } from '../../src/theme/themeStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const { login, loginWithGoogle, continueAsGuest, submitting, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleLogin = async () => {
    clearError();
    setLocalError('');
    if (!EMAIL_REGEX.test(email.trim())) {
      setLocalError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setLocalError('Password is required.');
      return;
    }
    const ok = await login(email, password);
    if (ok) {
      router.replace('/');
    }
  };

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/');
  };

  const handleGoogleLogin = async () => {
    if (googleBusy || submitting) return;
    clearError();
    setLocalError('');
    setGoogleBusy(true);
    try {
      const payload = await signInWithGoogle();
      if (!payload) return;
      const ok = await loginWithGoogle(payload);
      if (ok) {
        router.replace('/');
      }
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setGoogleBusy(false);
    }
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.heading, { color: palette.primary }]}>Welcome Back</Text>
          <Text style={[styles.subheading, { color: palette.subtleText }]}>
            Sign in to sync your Naam Jap records across devices.
          </Text>

          {displayError ? (
            <View style={[styles.errorBox, { backgroundColor: `${palette.primary}15` }]}>
              <Text style={[styles.errorText, { color: palette.primary }]}>{displayError}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.text }]}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor={palette.subtleText}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={[
                styles.input,
                { backgroundColor: palette.card, borderColor: palette.border, color: palette.text },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: palette.text }]}>Password</Text>
            <View
              style={[
                styles.passwordRow,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor={palette.subtleText}
                secureTextEntry={!showPassword}
                style={[styles.passwordInput, { color: palette.text }]}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={palette.subtleText}
                />
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={() => void handleLogin()}
            disabled={submitting}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
          >
            {submitting ? (
              <ActivityIndicator color={palette.heroText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: palette.heroText }]}>Login</Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => void handleGoogleLogin()}
            disabled={submitting || googleBusy}
            accessibilityRole="button"
            accessibilityLabel="Continue with Google"
            style={[
              styles.googleBtn,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Ionicons name="logo-google" size={18} color={palette.primary} />
            <Text style={[styles.googleBtnText, { color: palette.text }]}>
              Continue with Google
            </Text>
          </Pressable>

          <View style={styles.links}>
            <Pressable onPress={() => router.replace('/auth/signup')}>
              <Text style={[styles.linkText, { color: palette.primary }]}>
                Don&apos;t have an account? Create Account
              </Text>
            </Pressable>
            <Pressable onPress={() => void handleGuest()}>
              <Text style={[styles.linkText, { color: palette.secondary }]}>
                Continue as Guest
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 24, gap: 16, justifyContent: 'center', flexGrow: 1 },
  heading: { fontSize: 26, fontWeight: '700' },
  subheading: { fontSize: 13, marginBottom: 6 },
  errorBox: { padding: 12, borderRadius: 12 },
  errorText: { fontSize: 13, fontWeight: '600' },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingLeft: 14,
  },
  passwordInput: { flex: 1, paddingVertical: 12, fontSize: 15 },
  eyeBtn: { padding: 12 },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
  googleBtn: {
    marginTop: 10,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: { fontSize: 15, fontWeight: '600' },
  links: { alignItems: 'center', gap: 12, marginTop: 10 },
  linkText: { fontSize: 14, fontWeight: '600' },
});
