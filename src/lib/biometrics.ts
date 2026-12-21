import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';

export type BiometricKind = 'face' | 'fingerprint' | 'iris' | 'other';

export interface BiometricSupport {
  available: boolean;
  enrolled: boolean;
  kind: BiometricKind | null;
}

const unsupported: BiometricSupport = { available: false, enrolled: false, kind: null };

export async function getBiometricSupport(): Promise<BiometricSupport> {
  if (Platform.OS === 'web') return unsupported;
  try {
    const [available, enrolled, types] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    const { AuthenticationType } = LocalAuthentication;
    const kind: BiometricKind | null = types.includes(AuthenticationType.FACIAL_RECOGNITION)
      ? 'face'
      : types.includes(AuthenticationType.FINGERPRINT)
        ? 'fingerprint'
        : types.includes(AuthenticationType.IRIS)
          ? 'iris'
          : types.length > 0
            ? 'other'
            : null;
    return { available, enrolled, kind };
  } catch {
    return unsupported;
  }
}

export async function authenticate(promptMessage: string, cancelLabel: string): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const result = await LocalAuthentication.authenticateAsync({ promptMessage, cancelLabel });
    return result.success;
  } catch {
    return false;
  }
}
