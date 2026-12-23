import { describe, expect, it } from 'vitest';
import { isNearby } from '../src/lib/geo';

describe('isNearby', () => {
  it('is waar als de afstand binnen de meetfout van de twee gsm\'s valt', () => {
    expect(isNearby(6.9, 5.7, 3)).toBe(true);
    expect(isNearby(35, 20, 20)).toBe(true);
  });

  it('is onwaar zodra de richting betrouwbaar is', () => {
    expect(isNearby(15, 5.7, 3)).toBe(false);
    expect(isNearby(60, 20, 20)).toBe(false);
  });

  it('werkt ook zonder bekende nauwkeurigheid', () => {
    expect(isNearby(5, null, null)).toBe(true);
    expect(isNearby(36, null, 12)).toBe(false);
  });
});
