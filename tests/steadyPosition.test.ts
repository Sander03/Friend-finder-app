import { describe, expect, it } from 'vitest';
import { distanceMeters } from '../src/lib/geo';
import { steadyPosition, type Fix, type Position } from '../src/lib/steadyPosition';

const metersNorth = (meters: number, accuracy: number | null = 10): Position => ({ lat: 50 + meters / 111_195, lng: 4, accuracy });
const fixAt = (position: Position): Fix => steadyPosition(null, position, null, 0);
const start = fixAt(metersNorth(0));

describe('steadyPosition', () => {
  it('neemt de eerste meting over', () => {
    expect(start.position).toEqual(metersNorth(0));
  });

  it('blijft op dezelfde plek als de gsm stilligt en de GPS wat schommelt', () => {
    let fix = start;
    [6, -8, 4, 9, -5].forEach((meters, i) => {
      fix = steadyPosition(fix, metersNorth(meters), 0, (i + 1) * 5000);
    });
    expect(fix.position).toBe(start.position);
    expect(fix.at).toBe(25_000);
  });

  it('negeert een onnauwkeurige uitschieter', () => {
    expect(steadyPosition(start, metersNorth(120, 100), null, 5000)).toBe(start);
  });

  it('neemt een onnauwkeurige meting toch over als er al 30 s niets beters is', () => {
    const rough = metersNorth(120, 100);
    expect(steadyPosition(start, rough, null, 31_000).position).toBe(rough);
  });

  it('herstelt van een foute eerste plek zodra een betere meting binnenkomt', () => {
    const wrong = fixAt(metersNorth(20, 60));
    const right = metersNorth(0, 8);
    expect(steadyPosition(wrong, right, null, 5000).position).toBe(right);
  });

  it('schuift bij stilstand naar het gemiddelde als de eerste plek ernaast zat', () => {
    let fix = fixAt(metersNorth(8));
    [1, -2, 2, 0, -1, 1, 0, -2, 1, 0].forEach((meters, i) => {
      fix = steadyPosition(fix, metersNorth(meters), 0, (i + 1) * 2000);
    });
    expect(distanceMeters(fix.position, metersNorth(0))).toBeLessThan(5);
  });

  it('volgt meteen als je wandelt', () => {
    const next = metersNorth(6);
    expect(steadyPosition(start, next, 1.3, 5000).position).toBe(next);
  });

  it('volgt ook zonder snelheid zodra je ver genoeg bent', () => {
    let fix = start;
    for (let i = 1; i <= 8; i++) fix = steadyPosition(fix, metersNorth(i * 5), null, i * 5000);
    expect(fix.position.lat).toBeGreaterThan(metersNorth(25).lat);
  });

  it('blijft volgen als je wandelt en de GPS even wat slechter is', () => {
    const next = metersNorth(15, 35);
    expect(steadyPosition(start, next, 1.3, 5000).position).toBe(next);
  });
});
