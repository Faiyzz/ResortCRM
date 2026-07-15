import { create } from 'zustand';
import type { AuthUser } from '@crm/types';
import {
  getAccessToken,
  loginRequest,
  logoutRequest,
  meRequest,
  refreshSession,
  setAccessToken,
  setUnauthorizedHandler,
} from '../services/api-client';

interface AuthState {
  user: AuthUser | null;
  bootstrapped: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => {
  setUnauthorizedHandler(() => {
    setAccessToken(null);
    set({ user: null });
  });

  return {
    user: null,
    bootstrapped: false,
    isLoading: false,

    async login(email, password) {
      set({ isLoading: true });
      try {
        const result = await loginRequest(email, password);
        setAccessToken(result.accessToken);
        set({ user: result.user, isLoading: false });
      } catch (err) {
        set({ isLoading: false });
        throw err;
      }
    },

    async logout() {
      try {
        await logoutRequest();
      } finally {
        setAccessToken(null);
        set({ user: null });
      }
    },

    async bootstrap() {
      try {
        if (!getAccessToken()) {
          const refreshed = await refreshSession();
          setAccessToken(refreshed.accessToken);
          set({ user: refreshed.user, bootstrapped: true });
          return;
        }
        const user = await meRequest();
        set({ user, bootstrapped: true });
      } catch {
        setAccessToken(null);
        set({ user: null, bootstrapped: true });
      }
    },
  };
});
