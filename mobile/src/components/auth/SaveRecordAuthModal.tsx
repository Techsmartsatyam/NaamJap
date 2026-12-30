import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useThemeStore } from '../../theme/themeStore';

interface SaveRecordAuthModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SaveRecordAuthModal({ visible, onClose }: SaveRecordAuthModalProps) {
  const router = useRouter();
  const palette = useThemeStore((s) => s.palette);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <View style={[styles.iconWrap, { backgroundColor: `${palette.primary}15` }]}>
            <Ionicons name="cloud-upload-outline" size={28} color={palette.primary} />
          </View>
          <Text style={[styles.title, { color: palette.primary }]}>Sign In Required</Text>
          <Text style={[styles.body, { color: palette.subtleText }]}>
            Sign in to securely save and access your Jap records across your devices. Your local
            guest counts will be preserved.
          </Text>

          <Pressable
            onPress={() => {
              onClose();
              router.push('/auth/login');
            }}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={[styles.primaryBtnText, { color: palette.heroText }]}>Login</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              onClose();
              router.push('/auth/signup');
            }}
            style={[styles.secondaryBtn, { borderColor: palette.primary }]}
          >
            <Text style={[styles.secondaryBtnText, { color: palette.primary }]}>
              Create Account
            </Text>
          </Pressable>

          <Pressable onPress={onClose} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: palette.subtleText }]}>
              Continue as Guest
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 22,
    gap: 12,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 13, lineHeight: 19, textAlign: 'center', marginBottom: 4 },
  primaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700' },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '700' },
  cancelBtn: { paddingVertical: 8 },
  cancelText: { fontSize: 13, fontWeight: '600' },
});
