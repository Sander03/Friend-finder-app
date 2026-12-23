import { getLanguage, t, type TranslationKey } from '../i18n';

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

export function distanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

export function bearingDegrees(a: LatLng, b: LatLng): number {
  const y = Math.sin(toRad(b.lng - a.lng)) * Math.cos(toRad(b.lat));
  const x =
    Math.cos(toRad(a.lat)) * Math.sin(toRad(b.lat)) -
    Math.sin(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.cos(toRad(b.lng - a.lng));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

const NEARBY_M = 10;
const NEARBY_PER_ACCURACY = 1.5;

export function isNearby(meters: number, myAccuracy: number | null, friendAccuracy: number | null): boolean {
  return meters < Math.max(NEARBY_M, Math.hypot(myAccuracy ?? 0, friendAccuracy ?? 0) * NEARBY_PER_ACCURACY);
}

const DIRECTIONS: TranslationKey[] = ['north', 'northEast', 'east', 'southEast', 'south', 'southWest', 'west', 'northWest'];

export function compassWord(bearing: number): string {
  return t(DIRECTIONS[Math.round(bearing / 45) % 8]);
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 5) * 5 || 1} m`;
  const km = (meters / 1000).toFixed(1);
  return `${getLanguage() === 'nl' ? km.replace('.', ',') : km} km`;
}

export function offsetMeters(a: LatLng, b: LatLng): { east: number; north: number } {
  const north = toRad(b.lat - a.lat) * EARTH_RADIUS_M;
  const east = toRad(b.lng - a.lng) * EARTH_RADIUS_M * Math.cos(toRad(a.lat));
  return { east, north };
}

export function rotateToHeading(offset: { east: number; north: number }, heading: number): { right: number; ahead: number } {
  const h = toRad(heading);
  return {
    right: offset.east * Math.cos(h) - offset.north * Math.sin(h),
    ahead: offset.east * Math.sin(h) + offset.north * Math.cos(h),
  };
}

const RADAR_RANGES_M = [80, 100, 200, 400, 600, 1000, 1600, 2000, 4000, 6000, 10_000, 20_000, 40_000, 100_000];
const EDGE_MARGIN = 1.3;

export function radarRange(distances: number[]): number {
  const needed = Math.max(0, ...distances) * EDGE_MARGIN;
  return RADAR_RANGES_M.find((range) => range >= needed) ?? needed;
}

export function angleBetween(from: number, to: number): number {
  return ((((to - from) % 360) + 540) % 360) - 180;
}

export function headingFromMotion({ alpha, beta, gamma }: { alpha: number; beta: number; gamma: number }): number {
  const correction = Math.atan2(-Math.sin(beta) * Math.sin(gamma), Math.cos(gamma));
  return (toDeg(correction - alpha) + 720) % 360;
}

const CALM_MS = 600;
const FAST_MS = 150;
const FASTER_PER_DEGREE_MS = 26;

export function smoothHeading(current: number, target: number, elapsedMs: number): number {
  const difference = angleBetween(current, target);
  const settleMs = Math.max(FAST_MS, CALM_MS - Math.abs(difference) * FASTER_PER_DEGREE_MS);
  const next = current + difference * (1 - Math.exp(-elapsedMs / settleMs));
  return (next + 360) % 360;
}

export function nearest<T extends LatLng>(point: LatLng, items: T[]): { item: T; meters: number } | null {
  let best: { item: T; meters: number } | null = null;
  for (const item of items) {
    const meters = distanceMeters(point, item);
    if (best === null || meters < best.meters) best = { item, meters };
  }
  return best;
}

export function timeAgo(iso: string, now: number = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return t('justNow');
  if (minutes < 60) return t('minutesAgo', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('hoursAgo', { n: hours });
  return t('overADayAgo');
}

export function isStale(iso: string, now: number = Date.now()): boolean {
  return now - new Date(iso).getTime() > 10 * 60_000;
}

export function timeLeft(iso: string, now: number = Date.now()): string {
  const minutes = Math.floor((new Date(iso).getTime() - now) / 60_000);
  if (minutes <= 0) return t('expired');
  if (minutes < 60) return t('minutesLeft', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return t('hoursLeft', { n: hours });
  const days = Math.floor(hours / 24);
  return days < 60 ? t('daysLeft', { n: days }) : t('monthsLeft', { n: Math.floor(days / 30) });
}

export function isExpired(iso: string, now: number = Date.now()): boolean {
  return new Date(iso).getTime() <= now;
}
