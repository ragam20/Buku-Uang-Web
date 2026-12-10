import { create } from "zustand";

interface AuthState {
  accessToken: string | null;
  sessionVersion: number;
  startSession: (token: string) => void;
  setAccessToken: (token: string) => void;
  clearAccessToken: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  sessionVersion: 0,

  startSession: (token: string) => {
    set((state) => ({ accessToken: token, sessionVersion: state.sessionVersion + 1 }));
  },

  setAccessToken: (token: string) => {
    set({ accessToken: token });
  },

  clearAccessToken: () => {
    set((state) => ({ accessToken: null, sessionVersion: state.sessionVersion + 1 }));
  },
}));
