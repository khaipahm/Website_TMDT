import { create } from 'zustand';
import { getMeApi, logoutApi } from '../api/auth.api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('accessToken') || null,
  isAuthenticated: !!localStorage.getItem('accessToken'),
  hydrating: false,

  login: (user, token) => {
    if (token) localStorage.setItem('accessToken', token);
    set({ user, token, isAuthenticated: true });
  },

  hydrateUser: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token || get().user || get().hydrating) return;
    set({ hydrating: true });
    try {
      const res = await getMeApi();
      const user = res.data?.data?.user || null;
      set({ user, isAuthenticated: !!user, hydrating: false });
    } catch {
      localStorage.removeItem('accessToken');
      set({ user: null, token: null, isAuthenticated: false, hydrating: false });
    }
  },

  logout: async () => {
    try {
      await logoutApi();
    } catch {
      // Ignore network errors when clearing local session
    }
    localStorage.removeItem('accessToken');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
