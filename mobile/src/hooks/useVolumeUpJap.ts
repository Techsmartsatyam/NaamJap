import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { AppState, NativeEventEmitter, NativeModules, Platform } from 'react-native';

const VolumeButtonModule = NativeModules.VolumeButtonModule as
  | {
      setListening: (enabled: boolean) => void;
      addListener: (eventName: string) => void;
      removeListeners: (count: number) => void;
    }
  | undefined;

/**
 * Listens for physical Android Volume Up presses ONLY when:
 * 1. Running in a native Expo Development Build / APK with VolumeButtonModule
 * 2. The Naam Jap screen is focused
 * 3. The app is in the foreground ('active')
 *
 * Gracefully no-ops in Expo Go where custom native modules are unavailable.
 */
export function useVolumeUpJap(onVolumeUp: () => void): { isNativeSupported: boolean } {
  const pathname = usePathname();
  const isFocused = pathname === '/jap';
  const isNativeSupported = Platform.OS === 'android' && Boolean(VolumeButtonModule);

  useEffect(() => {
    if (!isNativeSupported || !VolumeButtonModule) return;

    const updateListening = (appState: string) => {
      const shouldListen = isFocused && appState === 'active';
      VolumeButtonModule.setListening(shouldListen);
    };

    updateListening(AppState.currentState || 'active');

    const emitter = new NativeEventEmitter(VolumeButtonModule);
    const sub = emitter.addListener('onVolumeUpPress', () => {
      onVolumeUp();
    });

    const appStateSub = AppState.addEventListener('change', updateListening);

    return () => {
      VolumeButtonModule.setListening(false);
      sub.remove();
      appStateSub.remove();
    };
  }, [isFocused, isNativeSupported, onVolumeUp]);

  return { isNativeSupported };
}
