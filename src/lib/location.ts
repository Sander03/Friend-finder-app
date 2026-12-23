import * as Location from 'expo-location';
import { DeviceMotion } from 'expo-sensors';
import { Linking, Platform } from 'react-native';
import { angleBetween, headingFromMotion } from './geo';
import { steadyPosition, type Fix, type Position } from './steadyPosition';

export type { Position };

export type PermissionState = 'unknown' | 'granted' | 'denied';
export type LocationProblem = 'denied' | 'off';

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

export function openLocationSettings(): void {
  if (Platform.OS === 'android') Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(openPhoneSettings);
  else openPhoneSettings();
}

export async function canWatchPosition(): Promise<boolean> {
  try {
    if ((await getPermission()) !== 'granted') return false;
    return Platform.OS === 'web' || (await Location.hasServicesEnabledAsync());
  } catch {
    return false;
  }
}

export async function isLocationOff(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  return !(await Location.hasServicesEnabledAsync().catch(() => true));
}

const OLD_FIX_MS = 15_000;
const OLD_FIX_ACCURACY_M = 100;

export function watchPosition(onPosition: (position: Position) => void, onProblem: (problem: LocationProblem) => void): () => void {
  let fix: Fix | null = null;
  const report = (coords: { latitude: number; longitude: number; accuracy: number | null; speed: number | null }) => {
    fix = steadyPosition(fix, { lat: coords.latitude, lng: coords.longitude, accuracy: coords.accuracy }, coords.speed, Date.now());
    onPosition(fix.position);
  };

  if (Platform.OS === 'web') {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      onProblem('denied');
      return () => {};
    }
    const id = navigator.geolocation.watchPosition(
      (pos) => report(pos.coords),
      (error) => {
        if (error.code === error.PERMISSION_DENIED) onProblem('denied');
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
      onProblem('denied');
      return;
    }
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 0, timeInterval: 2_000 },
      (loc) => {
        if (stopped) return;
        const isOld = Date.now() - loc.timestamp > OLD_FIX_MS;
        report(isOld ? { ...loc.coords, accuracy: Math.max(OLD_FIX_ACCURACY_M, loc.coords.accuracy ?? 0), speed: null } : loc.coords);
      },
    );
    if (stopped) sub.remove();
    else subscription = sub;
  })().catch(async () => {
    const isOff = await isLocationOff();
    if (!stopped) onProblem(isOff ? 'off' : 'denied');
  });

  return () => {
    stopped = true;
    subscription?.remove();
  };
}

const MOTION_INTERVAL_MS = 50;

export function watchHeading(onHeading: (degrees: number) => void): () => void {
  if (Platform.OS === 'web') return () => {};

  let subscription: Location.LocationSubscription | null = null;
  let motion: { remove: () => void } | null = null;
  let declination = 0;
  let stopped = false;

  if (Platform.OS === 'android') {
    DeviceMotion.isAvailableAsync()
      .then((available) => {
        if (stopped || !available) return;
        DeviceMotion.setUpdateInterval(MOTION_INTERVAL_MS);
        motion = DeviceMotion.addListener(({ rotation }) => {
          if (!stopped && rotation) onHeading((headingFromMotion(rotation) + declination + 360) % 360);
        });
      })
      .catch(() => {});
  }

  Location.watchHeadingAsync(({ trueHeading, magHeading }) => {
    if (stopped) return;
    if (trueHeading >= 0) declination = angleBetween(magHeading, trueHeading);
    if (motion === null) onHeading(trueHeading >= 0 ? trueHeading : magHeading);
  })
    .then((sub) => {
      if (stopped) sub.remove();
      else subscription = sub;
    })
    .catch(() => {});

  return () => {
    stopped = true;
    motion?.remove();
    subscription?.remove();
  };
}
