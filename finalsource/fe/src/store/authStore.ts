import { create } from 'zustand';
import type { SessionData } from '../api/auth';

interface AuthState {
  user: SessionData['user'] | null;
  expiresAt: string | null;
  setSession: (data: SessionData) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  expiresAt: null,
  setSession: (data) => set({ user: data.user, expiresAt: data.session.expiresAt }),
  clearSession: () => set({ user: null, expiresAt: null }),
}));
