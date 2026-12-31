import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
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

const WALLPAPER = require('../../assets/images/hero-radha-krishna.jpg');

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { mobileNumber } = useLocalSearchParams<{ mobileNumber: string }>();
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
      setLocalError('कृपया 6 अंकों का OTP दर्ज करें।');
      return;
    }
    if (!mobileNumber) {
      setLocalError('मोबाइल नंबर उपलब्ध नहीं है। कृपया वापस जाकर पुनः प्रयास करें।');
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
    <ImageBackground source={WALLPAPER} resizeMode="cover" style={styles.wallpaper}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.flex}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.brandBlock}>
                <View style={styles.lotusCircle}>
                  <Ionicons name="shield-checkmark-outline" size={32} color="#F2C272" />
                </View>
                <Text style={styles.brandTitle}>श्री राधा नाम</Text>
                <Text style={styles.greeting}>OTP सत्यापन</Text>
              </View>

              <View style={styles.formCard}>
                <Text style={styles.subheading}>
                  Enter the 6-digit code sent to{' '}
                  <Text style={styles.mobileHighlight}>{mobileNumber || 'your mobile'}</Text>
                </Text>

                {displayError ? (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color="#FFD7A8" />
                    <Text style={styles.errorText}>{displayError}</Text>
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
                      style={[styles.otpBox, d ? styles.otpBoxFilled : null]}
                    />
                  ))}
                </View>

                <Pressable
                  onPress={() => void handleVerify()}
                  disabled={submitting}
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    submitting && styles.btnDisabled,
                    pressed && styles.pressed,
                  ]}
                >
                  {submitting ? (
                    <ActivityIndicator color="#392B25" />
                  ) : (
                    <Text style={styles.primaryBtnText}>Verify OTP</Text>
                  )}
                </Pressable>

                <View style={styles.footerRow}>
                  <Pressable onPress={() => router.back()}>
                    <Text style={styles.linkIvory}>Edit Number</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void handleResend()}
                    disabled={countdown > 0 || submitting}
                  >
                    <Text
                      style={[
                        styles.linkGold,
                        countdown > 0 && { color: 'rgba(242, 194, 114, 0.5)' },
                      ]}
                    >
                      {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  wallpaper: { flex: 1 },
  overlay: { flex: 1, backgroundColor: 'rgba(46, 15, 22, 0.74)' },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: 'center',
    gap: 20,
  },
  brandBlock: { alignItems: 'center', gap: 6 },
  lotusCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: '#E8BC66',
    backgroundColor: 'rgba(56, 20, 26, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  brandTitle: { fontSize: 28, fontWeight: '700', color: '#FFF8E7' },
  greeting: { fontSize: 18, fontWeight: '600', color: '#F2C272' },
  formCard: {
    backgroundColor: 'rgba(42, 14, 20, 0.7)',
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: 'rgba(226, 180, 90, 0.55)',
    padding: 22,
    gap: 16,
  },
  subheading: { fontSize: 13, color: '#E8D8C3', textAlign: 'center', lineHeight: 19 },
  mobileHighlight: { color: '#F2C272', fontWeight: '700' },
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
  errorText: { flex: 1, fontSize: 12.5, color: '#FFE5C4', fontWeight: '600' },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  otpBox: {
    flex: 1,
    height: 52,
    borderWidth: 1.4,
    borderColor: 'rgba(201, 150, 59, 0.55)',
    backgroundColor: 'rgba(255, 248, 231, 0.1)',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF8E7',
  },
  otpBoxFilled: {
    borderColor: '#F2C272',
    backgroundColor: 'rgba(201, 150, 59, 0.2)',
  },
  primaryBtn: {
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: '#E8B85C',
    borderWidth: 1,
    borderColor: '#F5D68E',
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.7 },
  primaryBtnText: { fontSize: 15.5, fontWeight: '700', color: '#392B25' },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  linkGold: { fontSize: 13, fontWeight: '600', color: '#F2C272' },
  linkIvory: { fontSize: 13, fontWeight: '600', color: '#F5E6D3' },
  pressed: { opacity: 0.85 },
});
