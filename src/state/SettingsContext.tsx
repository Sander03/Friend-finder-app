import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocales } from 'expo-localization';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import { setLanguage, t, type Language } from '../i18n';
import { applyColorScheme, colors, type ColorScheme, type Palette } from '../theme';

const KEY = 'waarbenje.settings';

export type ThemeSetting = 'system' | ColorScheme;
export type LanguageSetting = 'system' | Language;

export interface Settings {
  mapView: 'radar' | 'map';
  theme: ThemeSetting;
  language: LanguageSetting;
  shareLocation: boolean;
  biometricLock: boolean;
}

interface SettingsContextValue extends Settings {
  scheme: ColorScheme;
  activeLanguage: Language;
  loaded: boolean;
  update: (changes: Partial<Settings>) => void;
}

const defaults: Settings = { mapView: 'radar', theme: 'system', language: 'system', shareLocation: true, biometricLock: false };

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loaded, setLoaded] = useState(false);
  const systemScheme = useColorScheme();
  const locales = useLocales();

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((saved) => {
        if (saved !== null) setSettings({ ...defaults, ...(JSON.parse(saved) as Partial<Settings>) });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((changes: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...changes };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const scheme: ColorScheme = settings.theme === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : settings.theme;
  const phoneLanguage: Language = locales[0]?.languageCode === 'nl' ? 'nl' : 'en';
  const activeLanguage: Language = settings.language === 'system' ? phoneLanguage : settings.language;

  applyColorScheme(scheme);
  setLanguage(activeLanguage);

  const value = useMemo(
    () => ({ ...settings, scheme, activeLanguage, loaded, update }),
    [settings, scheme, activeLanguage, loaded, update],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (context === null) throw new Error('useSettings moet binnen een SettingsProvider gebruikt worden');
  return context;
}

export function useTheme(): { scheme: ColorScheme; colors: Palette } {
  const { scheme } = useSettings();
  return { scheme, colors };
}

export function useT(): typeof t {
  useSettings();
  return t;
}
