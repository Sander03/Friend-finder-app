import { beforeEach, describe, expect, it } from 'vitest';
import { setLanguage, t } from '../src/i18n';
import {
  bearingDegrees,
  compassWord,
  distanceMeters,
  formatDistance,
  isExpired,
  isStale,
  nearest,
  rotateToHeading,
  timeAgo,
  timeLeft,
} from '../src/lib/geo';

const NOW = Date.parse('2026-07-01T12:00:00Z');
const minutesFromNow = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();

beforeEach(() => setLanguage('nl'));

describe('distanceMeters', () => {
  it('is 0 voor hetzelfde punt', () => {
    expect(distanceMeters({ lat: 50.97, lng: 4.69 }, { lat: 50.97, lng: 4.69 })).toBe(0);
  });

  it('meet ongeveer 111 km per breedtegraad', () => {
    const meters = distanceMeters({ lat: 50, lng: 4 }, { lat: 51, lng: 4 });
    expect(meters).toBeGreaterThan(111_000);
    expect(meters).toBeLessThan(111_400);
  });
});

describe('bearingDegrees en compassWord', () => {
  it('geeft 0 graden en noorden voor een punt recht boven je', () => {
    const bearing = bearingDegrees({ lat: 50, lng: 4 }, { lat: 50.01, lng: 4 });
    expect(bearing).toBeCloseTo(0, 1);
    expect(compassWord(bearing)).toBe('noorden');
  });

  it('geeft ongeveer 90 graden voor een punt recht naar het oosten', () => {
    expect(bearingDegrees({ lat: 50, lng: 4 }, { lat: 50, lng: 4.01 })).toBeCloseTo(90, 0);
  });

  it('rondt 350 graden af naar noorden', () => {
    expect(compassWord(350)).toBe('noorden');
  });
});

describe('rotateToHeading', () => {
  const east = { east: 100, north: 0 };

  it('laat alles staan als je naar het noorden kijkt', () => {
    expect(rotateToHeading(east, 0)).toEqual({ right: 100, ahead: 0 });
  });

  it('zet een vriend in het oosten recht voor je als je naar het oosten kijkt', () => {
    const { right, ahead } = rotateToHeading(east, 90);
    expect(right).toBeCloseTo(0);
    expect(ahead).toBeCloseTo(100);
  });

  it('zet een vriend in het oosten links als je naar het zuiden kijkt', () => {
    const { right, ahead } = rotateToHeading(east, 180);
    expect(right).toBeCloseTo(-100);
    expect(ahead).toBeCloseTo(0);
  });
});

describe('formatDistance', () => {
  it('rondt korte afstanden af op 5 m', () => {
    expect(formatDistance(37)).toBe('35 m');
  });

  it('toont nooit 0 m', () => {
    expect(formatDistance(1)).toBe('1 m');
  });

  it('gebruikt een komma in het Nederlands en een punt in het Engels', () => {
    expect(formatDistance(2345)).toBe('2,3 km');
    setLanguage('en');
    expect(formatDistance(2345)).toBe('2.3 km');
  });
});

describe('nearest', () => {
  it('geeft null voor een lege lijst', () => {
    expect(nearest({ lat: 50, lng: 4 }, [])).toBeNull();
  });

  it('kiest het dichtste punt', () => {
    const stage = { name: 'Main Stage', lat: 50.0001, lng: 4 };
    const bar = { name: 'Bar', lat: 50.01, lng: 4 };
    expect(nearest({ lat: 50, lng: 4 }, [bar, stage])?.item.name).toBe('Main Stage');
  });
});

describe('tijd', () => {
  it('timeAgo telt minuten en uren', () => {
    expect(timeAgo(minutesFromNow(-0.5), NOW)).toBe(t('justNow'));
    expect(timeAgo(minutesFromNow(-5), NOW)).toBe(t('minutesAgo', { n: 5 }));
    expect(timeAgo(minutesFromNow(-125), NOW)).toBe(t('hoursAgo', { n: 2 }));
  });

  it('isStale na meer dan 10 minuten', () => {
    expect(isStale(minutesFromNow(-9), NOW)).toBe(false);
    expect(isStale(minutesFromNow(-11), NOW)).toBe(true);
  });

  it('isExpired en timeLeft voor een verlopen groep', () => {
    expect(isExpired(minutesFromNow(-1), NOW)).toBe(true);
    expect(isExpired(minutesFromNow(30), NOW)).toBe(false);
    expect(timeLeft(minutesFromNow(-1), NOW)).toBe('verlopen');
  });
});
