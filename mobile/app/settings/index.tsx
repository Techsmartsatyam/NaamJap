import { StyleSheet, Switch, Text, View } from 'react-native';
import { useJapStore } from '../../src/features/jap/japStore';
import { theme } from '../../src/theme/theme';

export default function SettingsScreen() {
  const { hapticsEnabled, toggleHaptics, initialized, error } = useJapStore();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.textCol}>
            <Text style={styles.title}>Haptic Feedback</Text>
            <Text style={styles.subtitle}>
              Gentle vibration on each Jap tap and stronger feedback on 108-bead completion.
            </Text>
          </View>
          <Switch
            value={hapticsEnabled}
            onValueChange={toggleHaptics}
            trackColor={{ false: theme.colors.border, true: theme.colors.peacockGreen }}
            thumbColor={theme.colors.ivoryCard}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Offline SQLite Storage</Text>
        <Text style={styles.subtitle}>
          Status: {initialized ? (error ? `Error: ${error}` : 'Initialized & Active') : 'Loading...'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Hardware Volume Button</Text>
        <Text style={styles.subtitle}>
          Not included in Phase 1. Physical Android volume-button counting requires a custom Kotlin
          Expo native module and development build, planned for a later phase.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.ivory,
    padding: theme.spacing.md,
    gap: theme.spacing.md,
  },
  card: {
    backgroundColor: theme.colors.ivoryCard,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  textCol: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.maroon,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: theme.colors.subtleText,
    lineHeight: 18,
  },
});
