import { create } from 'zustand';

export const RELOCK_AFTER_MS = 30_000;

interface LockState {
  locked: boolean;
  backgroundSince: number | null;
  unlock: () => void;
  wentToBackground: (now: number) => void;
  cameToForeground: (now: number) => void;
}

export const useLockStore = create<LockState>((set, get) => ({
  locked: true,
  backgroundSince: null,
  unlock: () => set({ locked: false, backgroundSince: null }),
  wentToBackground: (now) => {
    if (get().backgroundSince === null) set({ backgroundSince: now });
  },
  cameToForeground: (now) => {
    const { backgroundSince, locked } = get();
    const relock = backgroundSince !== null && now - backgroundSince >= RELOCK_AFTER_MS;
    set({ backgroundSince: null, locked: locked || relock });
  },
}));
