import { Platform } from 'react-native';

export type ColorScheme = 'dark' | 'light';

export interface Palette {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  label: string;
  faint: string;
  placeholder: string;
  accent: string;
  accentText: string;
  onAccent: string;
  danger: string;
  success: string;
  warning: string;
  successSoft: string;
  warningSoft: string;
  dangerSoft: string;
  meHalo: string;
}

const dark: Palette = {
  background: '#0E0F13',
  surface: '#15171D',
  surfaceRaised: '#1A1D24',
  border: '#252832',
  borderStrong: '#3A3F4B',
  text: '#F2F3F5',
  textMuted: '#9AA0AC',
  label: '#C4C8D0',
  faint: '#6B7180',
  placeholder: '#8F95A3',
  accent: '#C6F432',
  accentText: '#C6F432',
  onAccent: '#0E0F13',
  danger: '#FF8A6E',
  success: '#4ADE9B',
  warning: '#FFC24A',
  successSoft: '#1F2A10',
  warningSoft: '#2A2210',
  dangerSoft: '#2A1712',
  meHalo: 'rgba(198, 244, 50, 0.14)',
};

const light: Palette = {
  background: '#F5F6F8',
  surface: '#FFFFFF',
  surfaceRaised: '#ECEEF2',
  border: '#E1E4EA',
  borderStrong: '#C5CAD3',
  text: '#14161B',
  textMuted: '#5C6270',
  label: '#3C414C',
  faint: '#9298A4',
  placeholder: '#8A909C',
  accent: '#C6F432',
  accentText: '#4D7C0F',
  onAccent: '#0E0F13',
  danger: '#C2410C',
  success: '#15803D',
  warning: '#A16207',
  successSoft: '#ECF7D4',
  warningSoft: '#FDF3D7',
  dangerSoft: '#FDE5DC',
  meHalo: 'rgba(77, 124, 15, 0.16)',
};

export const palettes: Record<ColorScheme, Palette> = { dark, light };

export const colors: Palette = { ...dark };

let activeScheme: ColorScheme = 'dark';
let version = 0;

export function applyColorScheme(scheme: ColorScheme): void {
  if (scheme === activeScheme) return;
  Object.assign(colors, palettes[scheme]);
  activeScheme = scheme;
  version += 1;
}

export function themed<T extends object>(factory: () => T): T {
  let cache = factory();
  let builtFor = version;
  return new Proxy({} as T, {
    get(_target, key) {
      if (builtFor !== version) {
        cache = factory();
        builtFor = version;
      }
      return cache[key as keyof T];
    },
  });
}

export const spacing = {
  none: 0,
  sm: 8,
  md: 16,
  lg: 24,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 24,
  pill: 999,
} as const;

export const fonts = {
  display: Platform.select({ web: '"Space Grotesk", Inter, system-ui, sans-serif', default: undefined }),
  body: Platform.select({ web: 'Inter, system-ui, sans-serif', default: undefined }),
};
