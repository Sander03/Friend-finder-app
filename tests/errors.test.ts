import { afterEach, describe, expect, it } from 'vitest';
import { setLanguage } from '../src/i18n';
import { errorText } from '../src/lib/errors';

afterEach(() => setLanguage('nl'));

describe('errorText', () => {
  it('vertaalt fouten uit de database', () => {
    setLanguage('en');
    expect(errorText(new Error('Geen groep gevonden met deze code'))).toBe('No group found with this code');
    expect(errorText(new Error('Deze groep is verlopen'))).toBe('This group has expired');
    expect(errorText(new Error('Deze groep is vol (max. 20)'))).toBe('This group is full (max. 20)');
  });

  it('geeft een duidelijke tekst zonder internet', () => {
    expect(errorText(new Error('TypeError: Failed to fetch'))).toContain('Geen verbinding');
    expect(errorText(new Error('TypeError: Network request failed'))).toContain('Geen verbinding');
  });

  it('gebruikt de standaardtekst als er geen boodschap is', () => {
    expect(errorText(null, 'joinFailed')).toBe('Lid worden mislukt');
  });
});
