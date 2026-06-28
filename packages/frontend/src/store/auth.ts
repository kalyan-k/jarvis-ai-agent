import { create } from 'zustand';
import { apiFetch } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
}

const storedToken = localStorage.getItem('jarvis_token');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: storedToken ?? null,
  isAuthenticated: !!storedToken,
  isHydrating: !!storedToken,

  setAuth: (user, token) => {
    localStorage.setItem('jarvis_token', token);
    set({ user, token, isAuthenticated: true, isHydrating: false });
  },

  logout: () => {
    localStorage.removeItem('jarvis_token');
    localStorage.removeItem('jarvis_refresh_token');
    set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
  },

  hydrate: async () => {
    const token = get().token;
    if (!token) {
      set({ isHydrating: false });
      return;
    }

    try {
      const res = await apiFetch('/auth/me');
      if (res.success && res.data) {
        set({
          user: {
            id: res.data.id,
            email: res.data.email,
            name: res.data.name,
            picture: res.data.picture,
          },
          isAuthenticated: true,
          isHydrating: false,
        });
      } else {
        get().logout();
      }
    } catch {
      get().logout();
    }
  },
}));
