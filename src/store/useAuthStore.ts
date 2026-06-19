import { create } from "zustand";

//Models
import { User } from "../models/User";

interface AuthState {
    user: User | null;
    authLoading: boolean;
    setUser: (user: User | null) => void;
    setAuthLoading: (loading: boolean) => void;
}

const useAuthStore = create<AuthState>((set) => ({
    user: null,
    authLoading: true,
    setUser: (user) => set({ user }),
    setAuthLoading: (authLoading) => set({ authLoading })
}));

export default useAuthStore;