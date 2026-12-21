import { beforeEach, describe, expect, it, vi } from 'vitest';

const secure = new Map<string, string>();
const plain = new Map<string, string>();

vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
vi.mock('expo-secure-store', () => ({
  getItemAsync: async (key: string) => secure.get(key) ?? null,
  setItemAsync: async (key: string, value: string) => {
    if (!/^[A-Za-z0-9._-]+$/.test(key)) throw new Error(`ongeldige sleutel ${key}`);
    if (value.length > 2048) throw new Error('waarde te groot');
    secure.set(key, value);
  },
  deleteItemAsync: async (key: string) => {
    secure.delete(key);
  },
}));
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => plain.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      plain.set(key, value);
    },
    removeItem: async (key: string) => {
      plain.delete(key);
    },
  },
}));

const { authStorage } = await import('../src/lib/secureStorage');
const KEY = 'sb-orpyhlrvixabrkineoce-auth-token';

beforeEach(() => {
  secure.clear();
  plain.clear();
});

describe('authStorage op de gsm', () => {
  it('bewaart en leest een korte waarde', async () => {
    await authStorage.setItem(KEY, 'token');
    expect(await authStorage.getItem(KEY)).toBe('token');
  });

  it('splitst een lange sessie in stukken onder de limiet van SecureStore', async () => {
    const session = 'x'.repeat(5000);
    await authStorage.setItem(KEY, session);
    expect(await authStorage.getItem(KEY)).toBe(session);
    expect([...secure.values()].every((value) => value.length <= 2048)).toBe(true);
  });

  it('ruimt oude stukken op bij een kortere waarde', async () => {
    await authStorage.setItem(KEY, 'x'.repeat(5000));
    await authStorage.setItem(KEY, 'kort');
    expect(await authStorage.getItem(KEY)).toBe('kort');
    expect(secure.size).toBe(2);
  });

  it('verwijdert alles bij afmelden', async () => {
    await authStorage.setItem(KEY, 'x'.repeat(5000));
    await authStorage.removeItem(KEY);
    expect(await authStorage.getItem(KEY)).toBeNull();
    expect(secure.size).toBe(0);
  });

  it('verhuist een oude sessie uit AsyncStorage naar SecureStore', async () => {
    plain.set(KEY, 'oude-sessie');
    expect(await authStorage.getItem(KEY)).toBe('oude-sessie');
    expect(plain.has(KEY)).toBe(false);
    expect(await authStorage.getItem(KEY)).toBe('oude-sessie');
  });

  it('geeft null als er niets bewaard is', async () => {
    expect(await authStorage.getItem(KEY)).toBeNull();
  });
});
