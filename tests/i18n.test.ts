import { afterEach, describe, expect, it } from 'vitest';
import { getLanguage, locale, setLanguage, t } from '../src/i18n';

afterEach(() => setLanguage('nl'));

describe('t', () => {
  it('vertaalt naar de actieve taal', () => {
    setLanguage('nl');
    expect(t('settings')).toBe('Instellingen');
    setLanguage('en');
    expect(t('settings')).toBe('Settings');
  });

  it('vult variabelen in', () => {
    setLanguage('nl');
    expect(t('hi', { name: 'Niels' })).toBe('Hoi Niels');
  });

  it('laat een ontbrekende variabele staan', () => {
    setLanguage('nl');
    expect(t('hi')).toBe('Hoi {name}');
  });
});

describe('taal en locale', () => {
  it('geeft de locale voor datums', () => {
    setLanguage('nl');
    expect(getLanguage()).toBe('nl');
    expect(locale()).toBe('nl-BE');
    setLanguage('en');
    expect(locale()).toBe('en-GB');
  });
});
