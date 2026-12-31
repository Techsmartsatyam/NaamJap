import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { DevotionalAuthShell } from '../../src/components/auth/DevotionalAuthShell';
import { useAuthStore } from '../../src/features/auth/authStore';
import { signInWithGoogle } from '../../src/services/googleAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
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
    <DevotionalAuthShell greeting="राधे राधे" tagline="Welcome Back">
      <Text style={styles.formHeading}>Email Login</Text>
      <Text style={styles.formSubheading}>
        Sign in to sync your Naam Jap records across devices.
      </Text>

      {displayError ? (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={16} color="#FFD7A8" />
          <Text style={styles.errorText}>{displayError}</Text>
        </View>
      ) : null}

      <View style={styles.field}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor="rgba(255, 248, 231, 0.45)"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Email Address"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            placeholderTextColor="rgba(255, 248, 231, 0.45)"
            secureTextEntry={!showPassword}
            accessibilityLabel="Password"
            style={styles.passwordInput}
          />
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color="#F2C272"
            />
          </Pressable>
        </View>
      </View>

      <Pressable
        onPress={() => void handleLogin()}
        disabled={submitting}
        accessibilityRole="button"
        accessibilityLabel="Login"
        style={({ pressed }) => [
          styles.primaryBtn,
          submitting && styles.btnDisabled,
          pressed && styles.pressed,
        ]}
      >
        {submitting ? (
          <ActivityIndicator color="#392B25" />
        ) : (
          <>
            <Text style={styles.primaryBtnText}>Login</Text>
            <Ionicons name="arrow-forward" size={18} color="#392B25" />
          </>
        )}
      </Pressable>

      <Pressable
        onPress={() => void handleGoogleLogin()}
        disabled={submitting || googleBusy}
        accessibilityRole="button"
        accessibilityLabel="Continue with Google"
        style={({ pressed }) => [
          styles.googleBtn,
          (submitting || googleBusy) && styles.btnDisabled,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons name="logo-google" size={18} color="#F2C272" />
        <Text style={styles.googleBtnText}>Continue with Google</Text>
      </Pressable>

      <View style={styles.links}>
        <Pressable onPress={() => router.replace('/auth/mobile-login')}>
          <Text style={styles.linkGold}>Login with Mobile OTP</Text>
        </Pressable>
        <View style={styles.linksRow}>
          <Pressable onPress={() => router.replace('/auth/signup')}>
            <Text style={styles.linkIvory}>Create Account</Text>
          </Pressable>
          <Text style={styles.dot}>•</Text>
          <Pressable onPress={() => void handleGuest()}>
            <Text style={styles.linkIvory}>Continue as Guest</Text>
          </Pressable>
        </View>
      </View>
    </DevotionalAuthShell>
  );
}

const styles = StyleSheet.create({
  formHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFF8E7',
    textAlign: 'center',
  },
  formSubheading: {
    fontSize: 12.5,
    color: '#E8D8C3',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(169, 50, 38, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(242, 194, 114, 0.45)',
    borderRadius: 12,
    padding: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    color: '#FFE5C4',
    fontWeight: '600',
  },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#F2C272' },
  input: {
    borderWidth: 1.2,
    borderColor: '#C9963B',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 248, 231, 0.1)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#FFF8E7',
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#C9963B',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 248, 231, 0.1)',
    paddingLeft: 14,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#FFF8E7',
  },
  eyeBtn: { padding: 12 },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#E8B85C',
    borderWidth: 1,
    borderColor: '#F5D68E',
    marginTop: 4,
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { fontSize: 15.5, fontWeight: '700', color: '#392B25' },
  googleBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(242, 194, 114, 0.4)',
    backgroundColor: 'rgba(255, 248, 231, 0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  googleBtnText: { fontSize: 15, fontWeight: '600', color: '#FFF8E7' },
  links: { alignItems: 'center', gap: 10, marginTop: 6 },
  linksRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  linkGold: { fontSize: 13.5, fontWeight: '600', color: '#F2C272' },
  linkIvory: { fontSize: 13, fontWeight: '600', color: '#F5E6D3' },
  dot: { color: 'rgba(242, 194, 114, 0.6)' },
  pressed: { opacity: 0.85 },
});
