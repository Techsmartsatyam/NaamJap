import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ImageBackground, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const HERO_IMAGE = require('../../../assets/images/hero-radha-krishna.jpg');

interface LoginReminderModalProps {
  visible: boolean;
  onLogin: () => void;
  onDismiss: () => void;
}

export function LoginReminderModal({
  visible,
  onLogin,
  onDismiss,
}: LoginReminderModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Devotional top header banner */}
          <ImageBackground
            source={HERO_IMAGE}
            resizeMode="cover"
            style={styles.banner}
            imageStyle={styles.bannerImage}
          >
            <View style={styles.bannerOverlay}>
              <View style={styles.lotusCircle}>
                <Ionicons name="flower" size={30} color="#F2C272" />
              </View>
              <Text style={styles.brandTitle}>श्री राधा नाम</Text>
              <Text style={styles.brandGreeting}>राधे राधे</Text>
            </View>
          </ImageBackground>

          {/* Ornamental body */}
          <View style={styles.body}>
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerIcon}>❖</Text>
              <View style={styles.dividerLine} />
            </View>

            <Text style={styles.message}>अपने आध्यात्मिक सफर को आगे बढ़ाएं</Text>
            <Text style={styles.subMessage}>
              अपने जप रिकॉर्ड, संकल्प और भक्ति यात्रा को सुरक्षित रखने के लिए लॉगिन करें।
            </Text>

            <Pressable
              onPress={onLogin}
              accessibilityRole="button"
              accessibilityLabel="Login करें"
              style={({ pressed }) => [styles.loginBtn, pressed && styles.pressed]}
            >
              <Ionicons name="log-in-outline" size={18} color="#392B25" />
              <Text style={styles.loginBtnText}>Login करें</Text>
            </Pressable>

            <Pressable
              onPress={onDismiss}
              accessibilityRole="button"
              accessibilityLabel="अभी नहीं"
              style={({ pressed }) => [styles.laterBtn, pressed && styles.pressed]}
            >
              <Text style={styles.laterBtnText}>अभी नहीं</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 10, 14, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFF8E7',
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#C9963B',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  banner: {
    width: '100%',
    height: 148,
    justifyContent: 'center',
  },
  bannerImage: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  bannerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(58, 18, 25, 0.66)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  lotusCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: '#E8BC66',
    backgroundColor: 'rgba(58, 18, 25, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFF8E7',
    letterSpacing: 0.4,
  },
  brandGreeting: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F2C272',
    marginTop: 2,
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 20,
    alignItems: 'center',
    gap: 10,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '60%',
    gap: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#C9963B',
    opacity: 0.5,
  },
  dividerIcon: {
    fontSize: 11,
    color: '#B8842E',
  },
  message: {
    fontSize: 18,
    fontWeight: '700',
    color: '#5B222A',
    textAlign: 'center',
    lineHeight: 26,
    marginTop: 2,
  },
  subMessage: {
    fontSize: 12.5,
    color: '#6B5644',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 6,
  },
  loginBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E8B85C',
    borderWidth: 1,
    borderColor: '#B8842E',
    paddingVertical: 13,
    borderRadius: 14,
  },
  loginBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#392B25',
  },
  laterBtn: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D6C0A0',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  laterBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6E4A4E',
  },
  pressed: {
    opacity: 0.85,
  },
});
