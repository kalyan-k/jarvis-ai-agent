import { create } from 'zustand';

const STORAGE_KEY = 'jarvis_sidebar_collapsed';
const stored = localStorage.getItem(STORAGE_KEY) === 'true';

interface SidebarState {
  collapsed: boolean;
  mobileOpen: boolean;
  toggle: () => void;
  setMobileOpen: (open: boolean) => void;
}

export const useSidebarStore = create<SidebarState>((set, get) => ({
  collapsed: stored,
  mobileOpen: false,
  toggle: () => {
    const collapsed = !get().collapsed;
    localStorage.setItem(STORAGE_KEY, String(collapsed));
    set({ collapsed });
  },
  setMobileOpen: (mobileOpen) => set({ mobileOpen }),
}));
