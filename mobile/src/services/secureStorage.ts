import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * Platform-specific key-value storage for auth session tokens.
 * Uses Expo SecureStore on Android/iOS and localStorage on Web.
 */
export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      try {
        return typeof globalThis.localStorage !== 'undefined'
          ? globalThis.localStorage.getItem(key)
          : null;
      } catch {
        return null;
      }
    }
    return SecureStore.getItemAsync(key);
  },

  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof globalThis.localStorage !== 'undefined') {
          globalThis.localStorage.setItem(key, value);
        }
      } catch {
        // Ignore storage errors when localStorage is unavailable (e.g. private browsing)
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },

  async deleteItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        if (typeof globalThis.localStorage !== 'undefined') {
          globalThis.localStorage.removeItem(key);
        }
      } catch {
        // Ignore storage errors when localStorage is unavailable
      }
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};
