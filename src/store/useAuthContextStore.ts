import {create} from "zustand";
import * as AuthApi from "@/api/AuthApi.ts"
import AuthSessionManager from "@/api/AuthSessionManager.ts";

interface AuthState {
    error: string | null;
    emailConfirmed: boolean,
    checkSessionExist: () => boolean;
    initialize: () => Promise<() => void>;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string) => Promise<string | void>;
    signInWithGoogle: () => Promise<void>;
    logOut: () => Promise<void>;
    updatePassword: (newPassword: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    error: null,
    emailConfirmed: false,
    initializing: true,

    /**
     *  Méthode qui vérifie si une session existe
     */
    checkSessionExist: () => {
        const session = AuthSessionManager.getSession();
        return session != null;
    },
    /** Méthode utilisée dans le AuthProvider pour initialiser la session */
    initialize: async () => {
        // met directement à jour AuthSessionManager
        return await AuthApi.initializeSession();
    },

    signIn: async (email, password) => {
        const result = await AuthApi.signIn(email, password);
        if (result) return set({ error: result.error });
        set({
            error: null,
            emailConfirmed: true
        });
    },

    signUp: async (email, password) => {
        const result = await AuthApi.signUp(email, password);
        if (result.error) return set({ error: result.error });

        set({ error: null });

        return result.userId;
    },

    signInWithGoogle: async () => {
        const result = await AuthApi.signInWithGoogle();
        if (result?.error) return set({ error: result.error });
        set({ error: null });
    },

    logOut: async () => {
        const result = await AuthApi.logout();
        if (result?.error) return set({ error: result.error });

        set({ error: null, emailConfirmed: false });
    },

    updatePassword: async (newPassword: string) => {
        const result = await AuthApi.updatePassword(newPassword);
        if (result?.error) return set({ error: result.error });
    }

}));
