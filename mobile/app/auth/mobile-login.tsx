import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../src/features/auth/authStore';
import { useThemeStore } from '../../src/theme/themeStore';

export default function MobileLoginScreen() {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);
  const { sendOtp, submitting, error, clearError } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [localError, setLocalError] = useState('');

  const handleContinue = async () => {
    clearError();
    setLocalError('');
    const digits = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setLocalError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    const normalized = await sendOtp(`+91${digits}`);
    if (normalized) {
      router.push({
        pathname: '/auth/verify-otp',
        params: { mobileNumber: normalized },
      });
    }
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.content}
      >
        <Text style={[styles.heading, { color: palette.primary }]}>Mobile OTP Login</Text>
        <Text style={[styles.subheading, { color: palette.subtleText }]}>
          We will send a 6-digit verification code via SMS.
        </Text>

        {displayError ? (
          <View style={[styles.errorBox, { backgroundColor: `${palette.primary}15` }]}>
            <Text style={[styles.errorText, { color: palette.primary }]}>{displayError}</Text>
          </View>
        ) : null}

        <View
          style={[
            styles.phoneRow,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.prefix, { color: palette.primary, borderRightColor: palette.border }]}>
            +91
          </Text>
          <TextInput
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
            placeholder="9876543210"
            placeholderTextColor={palette.subtleText}
            keyboardType="phone-pad"
            maxLength={10}
            style={[styles.input, { color: palette.text }]}
          />
        </View>

        <Pressable
          onPress={() => void handleContinue()}
          disabled={submitting}
          style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
        >
          {submitting ? (
            <ActivityIndicator color={palette.heroText} />
          ) : (
            <Text style={[styles.primaryBtnText, { color: palette.heroText }]}>Continue</Text>
          )}
        </Pressable>

        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: palette.secondary }]}>Back</Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, padding: 24, justifyContent: 'center', gap: 16 },
  heading: { fontSize: 26, fontWeight: '700' },
  subheading: { fontSize: 13 },
  errorBox: { padding: 12, borderRadius: 12 },
  errorText: { fontSize: 13, fontWeight: '600' },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  prefix: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    fontWeight: '700',
    borderRightWidth: 1,
  },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, letterSpacing: 1 },
  primaryBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center', marginTop: 4 },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
  backBtn: { alignItems: 'center', paddingVertical: 8 },
  backText: { fontSize: 14, fontWeight: '600' },
});
