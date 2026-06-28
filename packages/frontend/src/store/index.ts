import { create } from 'zustand';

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
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

// Rehydrate from localStorage on load
const storedToken = localStorage.getItem('jarvis_token');

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: storedToken ?? null,
  // Start as authenticated if a token exists — Dashboard will validate it
  isAuthenticated: !!storedToken,
  setAuth: (user, token) => {
    localStorage.setItem('jarvis_token', token);
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('jarvis_token');
    localStorage.removeItem('jarvis_refresh_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
