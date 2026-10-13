import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: {
    id: 1,
    name: 'Khách hàng',
    email: 'customer@gmail.com',
    role: 'CUSTOMER',
  },
  token: null,
  isAuthenticated: true,

  login: (user, token) => set({ user, token, isAuthenticated: true }),
  logout: () => set({ user: null, token: null, isAuthenticated: false }),
}));
