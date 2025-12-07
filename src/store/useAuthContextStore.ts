import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { authService } from "@/store/AuthService.ts";

interface AuthState {
    error: string | null;
    session: Session | null;
    emailConfirmed: boolean,
    initializing: boolean;
    initialize: () => Promise<() => void>;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<string | void>;
    signInWithGoogle: () => Promise<void>;
    logOut: () => Promise<void>;
    updatePassword: (newPassword: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    error: null,
    session: null,
    emailConfirmed: false,
    initializing: true,

    /** Méthode utilisée dans le AuthProvider pour initialiser la session */
    initialize: async () => {
        set({ initializing: true });
        const { session, unsubscribe } = await authService.initializeSession();
        set({ session, initializing: false });
        return unsubscribe;
    },

    signIn: async (email, password) => {
        const result = await authService.signIn(email, password);
        if (result.error) return set({ error: result.error });
        set({ session: result.session, error: null, emailConfirmed: true });
    },

    signUp: async (email, password) => {
        const result = await authService.signUp(email, password);
        if (result.error) return set({ error: result.error });
        set({ session: result.session, error: null });
        return result.userId;
    },

    signInWithGoogle: async () => {
        const result = await authService.signInWithGoogle();
        if (result) {
            if (result.error) {
                return set({ error: result.error });
            }
            set({ error: null });
        }
    },

    logOut: async () => {
        const result = await authService.logout();
        if (result) {
            if (result.error) {
                return set({ error: result.error });
            }
        }
        set({ session: null, error: null, emailConfirmed: false });
    },

    updatePassword: async (newPassword: string) => {
        const result = await authService.updatePassword(newPassword);
        if (result) {
            if (result.error) return set({ error: result.error });
        }
    }
}));
