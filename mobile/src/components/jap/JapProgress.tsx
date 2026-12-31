import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useThemeStore } from '../../theme/themeStore';
import { theme } from '../../theme/theme';

interface JapProgressProps {
  todayCount: number;
  completedRounds: number;
  currentBead: number;
}

export function JapProgress({ todayCount, completedRounds, currentBead }: JapProgressProps) {
  const palette = useThemeStore((s) => s.palette);

  return (
    <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Today&apos;s Jap</Text>
        <Text style={[styles.value, { color: palette.primary }]}>{todayCount}</Text>
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Malas</Text>
        <Text style={[styles.value, { color: palette.secondary }]}>{completedRounds}</Text>
      </View>
      <View style={[styles.divider, { backgroundColor: palette.border }]} />
      <View style={styles.stat}>
        <Text style={[styles.label, { color: palette.subtleText }]}>Bead</Text>
        <Text style={[styles.value, { color: palette.accent }]}>{currentBead}/108</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    width: '100%',
    shadowColor: theme.colors.darkBrown,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    fontSize: 19,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    STEP 3B - 1 IS APPROVED.

Before proceeding with STEP 3B - 2, perform a READ- ONLY PostgreSQL readiness audit.

    Project:
  C: \Users\SONI RASTOGI\Downloads\NaamJap

Inspect:

    1. Current Prisma schema and all models.
2. Existing JSON user structure and authentication- related fields.
3. Existing Jaap event structure and user ID relationships.
4. Current backend environment configuration.
5. PostgreSQL setup requirements for Prisma 7.10.1.
6. Existing user ID compatibility with the Prisma schema.
7. Data migration risks and duplicate handling.
8. How existing scrypt password hashes will be preserved.
9. How guest users and SQLite local data will remain unaffected.
10. Whether the current authService.ts is ready for integration.

Important restrictions:
  - Do not modify any files.
- Do not install packages.
- Do not create or modify databases.
- Do not run migrations.
- Do not expose secrets or print environment variable values.
- Do not change existing JSON authentication.

  Return:
- Readiness status.
- Missing prerequisites.
- Database setup steps.
- Safe JSON - to - PostgreSQL migration strategy.
- Potential risks and recommended fixes.

Stop and wait for my approval.  },
});
