import { create } from 'zustand';
import { User, AuthState } from '../types';
import { saveAuthSession, loadAuthSession, clearAuthSession } from '../services/storage';

// ── Demo credentials ──────────────────────────────────────────────────────────
const DEMO_USERS: Record<string, { password: string; user: User }> = {
  'demo@salesapp.com': {
    password: 'demo1234',
    user: { id: 'u1', name: 'Alex Morgan', email: 'demo@salesapp.com', role: 'Field Sales Rep' },
  },
  'manager@salesapp.com': {
    password: 'manager1234',
    user: { id: 'u2', name: 'Jordan Lee', email: 'manager@salesapp.com', role: 'Sales Manager' },
  },
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isLoading: true,

  initialize: async () => {
    try {
      const session = await loadAuthSession();
      if (session) {
        set({ user: session.user as User, token: session.token, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const entry = DEMO_USERS[email.toLowerCase().trim()];
    if (!entry || entry.password !== password) {
      throw new Error('Invalid email or password');
    }
    const token = `demo-token-${Date.now()}`;
    await saveAuthSession(token, entry.user);
    set({ user: entry.user, token });
  },

  logout: async () => {
    await clearAuthSession();
    set({ user: null, token: null });
  },
}));
