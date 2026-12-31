import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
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

export default function MobileLoginScreen() {
  const router = useRouter();
  const { sendOtp, continueAsGuest, submitting, error, clearError } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [localError, setLocalError] = useState('');

  const handleContinue = async () => {
    clearError();
    setLocalError('');
    const digits = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setLocalError('कृपया 10 अंकों का सही मोबाइल नंबर दर्ज करें।');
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

  const handleGuest = async () => {
    await continueAsGuest();
    router.replace('/');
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
              {/* Top devotional branding */}
              <View style={styles.brandBlock}>
                <View style={styles.lotusCircle}>
                  <Ionicons name="flower" size={38} color="#F2C272" />
                </View>
                <Text style={styles.brandTitle}>श्री राधा नाम</Text>
                <Text style={styles.greeting}>राधे राधे</Text>
                <Text style={styles.tagline}>Begin Your Spiritual Journey</Text>
              </View>

              {/* Ornamental divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerIcon}>❖</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Login form card */}
              <View style={styles.formCard}>
                <Text style={styles.formHeading}>Mobile Number Login</Text>
                <Text style={styles.formSubheading}>
                  We will send a 6-digit OTP to verify your number.
                </Text>

                {displayError ? (
                  <View style={styles.errorBox}>
                    <Ionicons name="alert-circle-outline" size={16} color="#FFD7A8" />
                    <Text style={styles.errorText}>{displayError}</Text>
                  </View>
                ) : null}

                <View style={styles.phoneRow}>
                  <View style={styles.prefixBox}>
                    <Text style={styles.prefixText}>+91</Text>
                  </View>
                  <TextInput
                    value={phone}
                    onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                    placeholder="98765 43210"
                    placeholderTextColor="rgba(255, 248, 231, 0.45)"
                    keyboardType="phone-pad"
                    maxLength={10}
                    accessibilityLabel="Mobile number"
                    style={styles.input}
                  />
                </View>

                <Pressable
                  onPress={() => void handleContinue()}
                  disabled={submitting}
                  accessibilityRole="button"
                  accessibilityLabel="Continue"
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
                      <Text style={styles.primaryBtnText}>Continue</Text>
                      <Ionicons name="arrow-forward" size={18} color="#392B25" />
                    </>
                  )}
                </Pressable>

                <View style={styles.linksRow}>
                  <Pressable onPress={() => router.push('/auth/login')}>
                    <Text style={styles.linkGold}>Login with Email</Text>
                  </Pressable>
                  <Text style={styles.dot}>•</Text>
                  <Pressable onPress={() => void handleGuest()}>
                    <Text style={styles.linkIvory}>Continue as Guest</Text>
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
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(46, 15, 22, 0.72)',
  },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: 'center',
    gap: 20,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 6,
  },
  lotusCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 1.5,
    borderColor: '#E8BC66',
    backgroundColor: 'rgba(56, 20, 26, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFF8E7',
    letterSpacing: 0.5,
  },
  greeting: {
    fontSize: 20,
    fontWeight: '600',
    color: '#F2C272',
  },
  tagline: {
    fontSize: 13,
    letterSpacing: 0.8,
    color: '#F5E6D3',
    marginTop: 2,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    width: '55%',
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#C9963B',
    opacity: 0.65,
  },
  dividerIcon: {
    fontSize: 12,
    color: '#F2C272',
  },
  formCard: {
    backgroundColor: 'rgba(42, 14, 20, 0.68)',
    borderRadius: 24,
    borderWidth: 1.2,
    borderColor: 'rgba(226, 180, 90, 0.55)',
    padding: 22,
    gap: 14,
  },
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
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: '#C9963B',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 248, 231, 0.1)',
    overflow: 'hidden',
  },
  prefixBox: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: 'rgba(201, 150, 59, 0.5)',
    backgroundColor: 'rgba(201, 150, 59, 0.14)',
  },
  prefixText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F2C272',
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 1.2,
    color: '#FFF8E7',
  },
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
  primaryBtnText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#392B25',
  },
  linksRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  linkGold: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2C272',
  },
  linkIvory: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F5E6D3',
  },
  dot: {
    color: 'rgba(242, 194, 114, 0.6)',
  },
  pressed: { opacity: 0.85 },
});
