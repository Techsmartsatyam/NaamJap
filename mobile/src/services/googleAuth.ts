export type GoogleAuthPayload =
  | { idToken: string }
  | { code: string; codeVerifier: string; redirectUri: string };

/**
 * TypeScript base declaration; Metro resolves `googleAuth.native.ts` or `googleAuth.web.ts` at runtime.
 */
export async function signInWithGoogle(): Promise<GoogleAuthPayload | null> {
  throw new Error('Platform-specific googleAuth module was not resolved.');
}
