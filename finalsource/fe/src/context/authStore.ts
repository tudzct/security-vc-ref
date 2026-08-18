import { create } from 'zustand';
import type { AuthenticatedUser } from '../api/auth';

const tokenStorageKey = 'finebank.accessToken';

interface AuthState {
  user: AuthenticatedUser | null;
  rememberMe: boolean;
  setAuthenticated: (accessToken: string, user: AuthenticatedUser, rememberMe: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  rememberMe: false,
  setAuthenticated: (accessToken, user, rememberMe) => {
    localStorage.setItem(tokenStorageKey, accessToken);
    set({ user, rememberMe });
  },
  logout: () => {
    localStorage.removeItem(tokenStorageKey);
    set({ user: null, rememberMe: false });
  },
}));
