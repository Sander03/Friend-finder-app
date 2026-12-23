import { describe, expect, it } from 'vitest';
import { angleBetween, headingFromMotion } from '../src/lib/geo';

type Vector = [number, number, number];

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function heldPhone(facing: number, tilt: number, lean = 0) {
  const side: Vector = [Math.cos(rad(facing)), -Math.sin(rad(facing)), 0];
  const top: Vector = [Math.sin(rad(facing)) * Math.cos(rad(tilt)), Math.cos(rad(facing)) * Math.cos(rad(tilt)), Math.sin(rad(tilt))];
  const x = side.map((v, i) => v * Math.cos(rad(lean)) + top[i] * Math.sin(rad(lean))) as Vector;
  const y = top.map((v, i) => v * Math.cos(rad(lean)) - side[i] * Math.sin(rad(lean))) as Vector;
  const z = cross(x, y);
  return { alpha: -Math.atan2(y[0], y[1]), beta: Math.asin(y[2]), gamma: Math.atan2(-x[2], z[2]) };
}

describe('headingFromMotion', () => {
  const facings = [0, 45, 120, 200, 300];

  it.each([0, 30, 60, 80, 89, 91, 100, 130])('klopt als je de gsm %i graden rechtop houdt', (tilt) => {
    for (const facing of facings) {
      expect(Math.abs(angleBetween(headingFromMotion(heldPhone(facing, tilt)), facing))).toBeLessThan(0.01);
    }
  });

  it('springt niet als je de gsm wat scheef houdt rond verticaal', () => {
    for (const facing of facings) {
      for (const tilt of [70, 85, 95, 110]) {
        expect(Math.abs(angleBetween(headingFromMotion(heldPhone(facing, tilt, 10)), facing))).toBeLessThan(10);
      }
    }
  });

  it('geeft altijd een waarde tussen 0 en 360', () => {
    for (const facing of facings) {
      const heading = headingFromMotion(heldPhone(facing, 100));
      expect(heading).toBeGreaterThanOrEqual(0);
      expect(heading).toBeLessThan(360);
    }
  });
});
