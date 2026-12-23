import { distanceMeters, type LatLng } from './geo';

export interface Position extends LatLng {
  accuracy: number | null;
}

export interface Fix {
  position: Position;
  at: number;
  estimate: LatLng;
  variance: number;
}

const TRUST_MS = 30_000;
const ROUGH_M = 30;
const WALKING_MPS = 0.5;
const WALKING_ROUGH_M = 50;
const MIN_MOVE_M = 8;
const MOVE_PER_ACCURACY = 2;
const MAX_MOVE_M = 25;
const MIN_SHIFT_M = 3;
const SHIFT_PER_ACCURACY = 0.5;
const DRIFT_VARIANCE_PER_S = 0.1;

const startAt = (position: Position, now: number): Fix => ({
  position,
  at: now,
  estimate: { lat: position.lat, lng: position.lng },
  variance: (position.accuracy ?? 0) ** 2,
});

export function steadyPosition(previous: Fix | null, next: Position, speed: number | null, now: number): Fix {
  if (previous === null || previous.position.accuracy === null || next.accuracy === null) return startAt(next, now);

  const isWalking = speed !== null && speed >= WALKING_MPS;
  if (isWalking && next.accuracy <= WALKING_ROUGH_M) return startAt(next, now);

  const isRough = next.accuracy > Math.max(ROUGH_M, previous.position.accuracy * 2);
  if (isRough) return now - previous.at < TRUST_MS ? previous : startAt(next, now);

  if (next.accuracy < previous.position.accuracy * 0.6) return startAt(next, now);

  const moved = Math.min(MAX_MOVE_M, Math.max(MIN_MOVE_M, next.accuracy * MOVE_PER_ACCURACY));
  if (distanceMeters(previous.estimate, next) > moved) return startAt(next, now);

  const variance = previous.variance + (DRIFT_VARIANCE_PER_S * (now - previous.at)) / 1000;
  const weight = variance / (variance + next.accuracy ** 2 || 1);
  const estimate = {
    lat: previous.estimate.lat + weight * (next.lat - previous.estimate.lat),
    lng: previous.estimate.lng + weight * (next.lng - previous.estimate.lng),
  };
  const shift = Math.max(MIN_SHIFT_M, next.accuracy * SHIFT_PER_ACCURACY);
  const position = distanceMeters(previous.position, estimate) > shift ? { ...estimate, accuracy: next.accuracy } : previous.position;
  return { position, at: now, estimate, variance: variance * (1 - weight) };
}
