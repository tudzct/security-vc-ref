import { create } from 'zustand';
import type { LoginUser } from '../api/types';

interface AuthState {
  user: LoginUser | null;
  setUser: (user: LoginUser) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
}));
