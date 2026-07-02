import { create } from "zustand";
import { persist } from "zustand/middleware";
import { disconnectSocket } from "../services/socketClient.js";

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      logout: () => {
        disconnectSocket();
        set({ token: null, user: null });
      }
    }),
    {
      name: "connecthub-auth"
    }
  )
);
