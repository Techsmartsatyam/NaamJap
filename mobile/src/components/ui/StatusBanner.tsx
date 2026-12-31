import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { theme } from '../../theme/theme';

interface StatusBannerProps {
  variant: 'loading' | 'error' | 'success';
  message: string;
}

export function StatusBanner({ variant, message }: StatusBannerProps) {
  const isError = variant === 'error';
  const isSuccess = variant === 'success';

  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.banner,
        isError && styles.errorBanner,
        isSuccess && styles.successBanner,
      ]}
    >
      {variant === 'loading' ? (
        <ActivityIndicator size="small" color={theme.colors.maroon} />
      ) : null}
      <Text
        style={[
          styles.text,
          isError && styles.errorText,
          isSuccess && styles.successText,
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    width: '100%',
    backgroundColor: theme.colors.ivoryCard,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  errorBanner: {
    borderColor: theme.colors.danger,
    backgroundColor: '#FDEDEC',
  },
  successBanner: {
    borderColor: theme.colors.peacockGreen,
    backgroundColor: '#E6F2EF',
  },
  text: {
    fontSize: 13,
    color: theme.colors.subtleText,
    textAlign: 'center',
  },
  errorText: {
    color: theme.colors.danger,
    fontWeight: '500',
  },
  successText: {
    color: theme.colors.peacockGreen,
    fontWeight: '700',
  },
});
