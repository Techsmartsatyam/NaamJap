import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { mobileNumber } = useLocalSearchParams<{ mobileNumber: string }>();
  const palette = useThemeStore((s) => s.palette);
  const { verifyOtp, resendOtp, submitting, error, clearError } = useAuthStore();

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [localError, setLocalError] = useState('');
  const refs = useRef<Array<React.ComponentRef<typeof TextInput> | null>>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async () => {
    clearError();
    setLocalError('');
    const otp = digits.join('');
    if (otp.length !== 6) {
      setLocalError('Please enter the 6-digit OTP.');
      return;
    }
    if (!mobileNumber) {
      setLocalError('Missing mobile number. Please go back and try again.');
      return;
    }
    const ok = await verifyOtp(mobileNumber, otp);
    if (ok) {
      router.replace('/');
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || !mobileNumber) return;
    const ok = await resendOtp(mobileNumber);
    if (ok) setCountdown(30);
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.content}
      >
        <Text style={[styles.heading, { color: palette.primary }]}>Verify OTP</Text>
        <Text style={[styles.subheading, { color: palette.subtleText }]}>
          Enter the 6-digit code sent to {mobileNumber || 'your mobile'}.
        </Text>

        {displayError ? (
          <View style={[styles.errorBox, { backgroundColor: `${palette.primary}15` }]}>
            <Text style={[styles.errorText, { color: palette.primary }]}>{displayError}</Text>
          </View>
        ) : null}

        <View style={styles.otpRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              value={d}
              onChangeText={(val) => handleChange(i, val)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace' && !digits[i] && i > 0) {
                  refs.current[i - 1]?.focus();
                }
              }}
              keyboardType="number-pad"
              maxLength={1}
              style={[
                styles.otpBox,
                {
                  backgroundColor: palette.card,
                  borderColor: d ? palette.primary : palette.border,
                  color: palette.text,
                },
              ]}
            />
          ))}
        </View>

        <Pressable
          onPress={() => void handleVerify()}
          disabled={submitting}
          style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
        >
          {submitting ? (
            <ActivityIndicator color={palette.heroText} />
          ) : (
            <Text style={[styles.primaryBtnText, { color: palette.heroText }]}>Verify</Text>
          )}
        </Pressable>

        <View style={styles.footerRow}>
          <Pressable onPress={() => router.back()}>
            <Text style={[styles.linkText, { color: palette.secondary }]}>Edit Number</Text>
          </Pressable>
          <Pressable onPress={() => void handleResend()} disabled={countdown > 0 || submitting}>
            <Text
              style={[
                styles.linkText,
                { color: countdown > 0 ? palette.subtleText : palette.primary },
              ]}
            >
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
            </Text>
          </Pressable>
        </View>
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
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginVertical: 8 },
  otpBox: {
    flex: 1,
    height: 52,
    borderWidth: 1.5,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
  },
  primaryBtn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  linkText: { fontSize: 13, fontWeight: '600' },
});
