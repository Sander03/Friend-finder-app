import * as Location from 'expo-location';
import { Linking, Platform } from 'react-native';

export interface Position {
  lat: number;
  lng: number;
  accuracy: number | null;
}

export type PermissionState = 'unknown' | 'granted' | 'denied';

export async function getPermission(): Promise<PermissionState> {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || navigator.permissions === undefined) return 'unknown';
    try {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state === 'granted' ? 'granted' : status.state === 'denied' ? 'denied' : 'unknown';
    } catch {
      return 'unknown';
    }
  }
  const { status } = await Location.getForegroundPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'unknown';
}

export async function requestPermission(): Promise<PermissionState> {
  if (Platform.OS === 'web') {
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
        resolve('denied');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        () => resolve('granted'),
        (error) => resolve(error.code === error.PERMISSION_DENIED ? 'denied' : 'unknown'),
      );
    });
  }
  const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
  if (granted) return 'granted';
  return canAskAgain ? 'unknown' : 'denied';
}

export function openPhoneSettings(): void {
  if (Platform.OS !== 'web') void Linking.openSettings();
}

export function watchPosition(onPosition: (position: Position) => void, onDenied: () => void): () => void {
  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      onDenied();
      return () => {};
    }
    const id = navigator.geolocation.watchPosition(
      (pos) => onPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      (error) => {
        if (error.code === error.PERMISSION_DENIED) onDenied();
      },
      { enableHighAccuracy: true, maximumAge: 5_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }

  let subscription: Location.LocationSubscription | null = null;
  let stopped = false;
  (async () => {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (stopped) return;
    if (!granted) {
      onDenied();
      return;
    }
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5, timeInterval: 5_000 },
      (loc) => onPosition({ lat: loc.coords.latitude, lng: loc.coords.longitude, accuracy: loc.coords.accuracy }),
    );
    if (stopped) sub.remove();
    else subscription = sub;
  })().catch(onDenied);

  return () => {
    stopped = true;
    subscription?.remove();
  };
}

export function watchHeading(onHeading: (degrees: number) => void): () => void {
  if (Platform.OS === 'web') return () => {};

  let subscription: Location.LocationSubscription | null = null;
  let stopped = false;
  Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
    if (!stopped) onHeading(trueHeading >= 0 ? trueHeading : magHeading);
  })
    .then((sub) => {
      if (stopped) sub.remove();
      else subscription = sub;
    })
    .catch(() => {});

  return () => {
    stopped = true;
    subscription?.remove();
  };
}
