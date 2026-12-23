import { distanceMeters, isExpired, type LatLng } from './geo';

export const UPLOAD_EVERY_MS = 15_000;
export const UPLOAD_STILL_EVERY_MS = 60_000;
const UPLOAD_AFTER_METERS = 5;

export interface LastUpload extends LatLng {
  at: number;
  failed: boolean;
}

export function shouldUpload(last: LastUpload | null, position: LatLng, now: number): boolean {
  if (last === null) return true;
  const elapsed = now - last.at;
  if (last.failed) return elapsed >= UPLOAD_EVERY_MS;
  const moved = distanceMeters(last, position);
  return moved >= UPLOAD_AFTER_METERS || elapsed >= (moved === 0 ? UPLOAD_STILL_EVERY_MS : UPLOAD_EVERY_MS);
}

export function pickGroup<T extends { id: string; endsAt: string }>(groups: T[], preferred: string | null, now: number = Date.now()): T | null {
  const live = groups.filter((g) => !isExpired(g.endsAt, now));
  return live.find((g) => g.id === preferred) ?? live[0] ?? null;
}
