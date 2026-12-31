import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import type { GoogleAuthPayload } from './googleAuth';

let configured = false;

function ensureConfigured() {
  if (configured) return;
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  if (!webClientId) {
    throw new Error('Google Sign-In is not configured (missing EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID).');
  }
  GoogleSignin.configure({
    webClientId,
    offlineAccess: false,
  });
  configured = true;
}

export async function signInWithGoogle(): Promise<GoogleAuthPayload | null> {
  ensureConfigured();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (response.type === 'cancelled') {
      return null;
    }
    const idToken = response.data?.idToken;
    if (!idToken) {
      throw new Error('Google Sign-In did not return an ID token.');
    }
    return { idToken };
  } catch (err) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      (err as { code?: string }).code === statusCodes.SIGN_IN_CANCELLED
    ) {
      return null;
    }
    throw err;
  }
}
