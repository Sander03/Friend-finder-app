import { create } from 'zustand';
import {
  getCurrentUser,
  login as loginService,
  logout as logoutService,
  onAuthChange,
  signUp as signUpService,
  updateName as updateNameService,
} from '../services/authService';
import type { User } from '../types/User';
import { useLockStore } from './useLockStore';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isReady: boolean;
  isLoading: boolean;
  init: () => () => void;
  login: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateName: (name: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isReady: false,
  isLoading: false,
  init: () => {
    getCurrentUser()
      .then((user) => set({ user, isAuthenticated: user !== null, isReady: true }))
      .catch(() => set({ isReady: true }));
    return onAuthChange((user) => set({ user, isAuthenticated: user !== null, isReady: true }));
  },
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const user = await loginService(email, password);
      useLockStore.getState().unlock();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  signUp: async (name, email, password) => {
    set({ isLoading: true });
    try {
      const user = await signUpService(name, email, password);
      useLockStore.getState().unlock();
      set({ user, isAuthenticated: user !== null, isLoading: false });
      return user !== null;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  logout: async () => {
    await logoutService().catch(() => {});
    set({ user: null, isAuthenticated: false });
  },
  updateName: async (name) => {
    await updateNameService(name);
    const { user } = get();
    if (user !== null) set({ user: { ...user, name: name.trim().slice(0, 30) } });
  },
}));
