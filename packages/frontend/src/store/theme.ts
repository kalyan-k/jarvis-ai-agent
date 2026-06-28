import { create } from 'zustand';

export type Theme = 'dark' | 'light' | 'system';

const STORAGE_KEY = 'jarvis_theme';

function getSystemTheme(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function resolveTheme(theme: Theme): 'dark' | 'light' {
  return theme === 'system' ? getSystemTheme() : theme;
}

function applyTheme(resolved: 'dark' | 'light') {
  const root = document.documentElement;
  root.classList.remove('dark', 'light');
  root.classList.add(resolved);
  root.style.colorScheme = resolved;
}

const stored = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? 'system';
const initialResolved = resolveTheme(stored);
applyTheme(initialResolved);

interface ThemeState {
  theme: Theme;
  resolved: 'dark' | 'light';
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: stored,
  resolved: initialResolved,
  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    const resolved = resolveTheme(theme);
    applyTheme(resolved);
    set({ theme, resolved });
  },
  toggleTheme: () => {
    const next = get().resolved === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
}));

if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const { theme, setTheme } = useThemeStore.getState();
    if (theme === 'system') setTheme('system');
  });
}
