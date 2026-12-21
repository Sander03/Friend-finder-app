import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const CHUNK_SIZE = 1800;

const safeKey = (key: string) => key.replace(/[^A-Za-z0-9._-]/g, '_');
const countKey = (key: string) => `${safeKey(key)}.count`;
const chunkKey = (key: string, index: number) => `${safeKey(key)}.${index}`;

async function readChunks(key: string): Promise<string | null> {
  const count = await SecureStore.getItemAsync(countKey(key));
  if (count === null) return null;
  const parts: string[] = [];
  for (let i = 0; i < Number(count); i++) {
    const part = await SecureStore.getItemAsync(chunkKey(key, i));
    if (part === null) return null;
    parts.push(part);
  }
  return parts.join('');
}

async function removeChunks(key: string): Promise<void> {
  const count = await SecureStore.getItemAsync(countKey(key));
  if (count === null) return;
  for (let i = 0; i < Number(count); i++) await SecureStore.deleteItemAsync(chunkKey(key, i));
  await SecureStore.deleteItemAsync(countKey(key));
}

async function writeChunks(key: string, value: string): Promise<void> {
  await removeChunks(key);
  const count = Math.ceil(value.length / CHUNK_SIZE);
  for (let i = 0; i < count; i++) {
    await SecureStore.setItemAsync(chunkKey(key, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE));
  }
  await SecureStore.setItemAsync(countKey(key), String(count));
}

const nativeStorage = {
  async getItem(key: string): Promise<string | null> {
    const stored = await readChunks(key);
    if (stored !== null) return stored;
    const legacy = await AsyncStorage.getItem(key);
    if (legacy === null) return null;
    await writeChunks(key, legacy);
    await AsyncStorage.removeItem(key);
    return legacy;
  },
  setItem: writeChunks,
  removeItem: removeChunks,
};

export const authStorage = Platform.OS === 'web' ? AsyncStorage : nativeStorage;
