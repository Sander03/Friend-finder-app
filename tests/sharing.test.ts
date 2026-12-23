import { describe, expect, it } from 'vitest';
import { pickGroup, shouldUpload } from '../src/lib/sharing';

const NOW = Date.parse('2026-12-23T12:00:00Z');
const group = (id: string, hoursLeft: number) => ({ id, endsAt: new Date(NOW + hoursLeft * 3_600_000).toISOString() });

describe('pickGroup', () => {
  it('kiest de laatst gekozen groep', () => {
    expect(pickGroup([group('a', 5), group('b', 5)], 'b', NOW)?.id).toBe('b');
  });

  it('slaat een verlopen groep over, ook als die laatst gekozen was', () => {
    expect(pickGroup([group('a', -1), group('b', 5)], 'a', NOW)?.id).toBe('b');
  });

  it('geeft geen groep als alles verlopen is', () => {
    expect(pickGroup([group('a', -1)], 'a', NOW)).toBeNull();
    expect(pickGroup([], null, NOW)).toBeNull();
  });
});

describe('shouldUpload', () => {
  const here = { lat: 50.88, lng: 4.7 };
  const metersNorth = (m: number) => ({ lat: here.lat + m / 111_195, lng: here.lng });
  const last = (secondsAgo: number, failed = false) => ({ ...here, at: NOW - secondsAgo * 1000, failed });

  it('verstuurt de eerste positie meteen', () => {
    expect(shouldUpload(null, here, NOW)).toBe(true);
  });

  it('verstuurt elke minuut als je stilstaat', () => {
    expect(shouldUpload(last(59), here, NOW)).toBe(false);
    expect(shouldUpload(last(60), here, NOW)).toBe(true);
  });

  it('verstuurt na 5 meter meteen en anders na 15 seconden', () => {
    expect(shouldUpload(last(2), metersNorth(6), NOW)).toBe(true);
    expect(shouldUpload(last(2), metersNorth(3), NOW)).toBe(false);
    expect(shouldUpload(last(15), metersNorth(3), NOW)).toBe(true);
  });

  it('wacht 15 seconden na een mislukte poging', () => {
    expect(shouldUpload(last(2, true), metersNorth(20), NOW)).toBe(false);
    expect(shouldUpload(last(15, true), here, NOW)).toBe(true);
  });
});
