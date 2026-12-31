import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const WALLPAPER = require('../../../assets/images/hero-radha-krishna.jpg');

interface DevotionalAuthShellProps {
  icon?: keyof typeof Ionicons.glyphMap;
  greeting?: string;
  tagline?: string;
  children: React.ReactNode;
}

export function DevotionalAuthShell({
  icon = 'flower',
  greeting = 'राधे राधे',
  tagline,
  children,
}: DevotionalAuthShellProps) {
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
              {/* Devotional branding */}
              <View style={styles.brandBlock}>
                <View style={styles.lotusCircle}>
                  <Ionicons name={icon} size={36} color="#F2C272" />
                </View>
                <Text style={styles.brandTitle}>श्री राधा नाम</Text>
                <Text style={styles.greeting}>{greeting}</Text>
                {tagline ? <Text style={styles.tagline}>{tagline}</Text> : null}
              </View>

              {/* Ornamental divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerIcon}>❖</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Form card */}
              <View style={styles.formCard}>{children}</View>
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
    width: 76,
    height: 76,
    borderRadius: 38,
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
});
