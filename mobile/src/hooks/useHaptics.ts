import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';

export function useHaptics(enabled: boolean) {
  const triggerLight = useCallback(() => {
    if (!enabled) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [enabled]);

  const triggerRoundComplete = useCallback(() => {
    if (!enabled) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [enabled]);

  return { triggerLight, triggerRoundComplete };
}
