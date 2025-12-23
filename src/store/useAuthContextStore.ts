import { create } from "zustand";
import * as AuthApi from "@/api/AuthApi.ts"
import AuthSessionManager from "@/api/AuthSessionManager.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";

interface AuthState {
    error: string | null;
    isInitializing: boolean;
    checkSessionExist: () => boolean;
    initialize: () => Promise<() => void>;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, metadata?: {
        name: string;
        lastname: string;
        username: string;
    }) => Promise<string | void>;
    signInWithGoogle: () => Promise<void>;
    logOut: () => Promise<void>;
    updatePassword: (newPassword: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    error: null,
    isInitializing: true,

    /**
     * Méthode qui vérifie si une session existe
     */
    checkSessionExist: () => {
        const session = AuthSessionManager.getSession();
        return session != null;
    },

    /**
     * Méthode utilisée dans le AuthProvider pour initialiser la session
     */
    initialize: async () => {
        set({ isInitializing: true });
        try {
            // met directement à jour AuthSessionManager
            const cleanup = await AuthApi.initializeSession();
            set({ isInitializing: false });
            return cleanup;
        } catch (error) {
            set({ isInitializing: false });
            throw error;
        }
    },

    /**
     * Connexion classique avec email et mot de passe
     * Supabase gère automatiquement la vérification de confirmation email
     */
    signIn: async (email, password) => {
        const result = await AuthApi.signIn(email, password);
        if (result?.error) {
            return set({ error: result.error });
        }
        set({ error: null });
    },

    /**
     * Inscription d'un nouvel utilisateur avec métadonnées
     */
    signUp: async (email, password, metadata?) => {
        const result = await AuthApi.signUp(email, password, metadata);
        if (result.error) {
            return set({ error: result.error });
        }

        set({ error: null });
        return result.userId;
    },

    /**
     * Connexion via Google OAuth
     */
    signInWithGoogle: async () => {
        const result = await AuthApi.signInWithGoogle();
        if (result?.error) {
            return set({ error: result.error });
        }
        set({ error: null });
    },

    /**
     * Déconnexion
     */
    logOut: async () => {
        const result = await AuthApi.logout();
        if (result?.error) {
            return set({ error: result.error });
        }
        // Nettoyer l'état utilisateur pour éviter que la navbar reste en mode admin
        useUserStore.setState({ currentUser: null });
        set({ error: null });
    },

    /**
     * Mise à jour du mot de passe
     */
    updatePassword: async (newPassword: string) => {
        const result = await AuthApi.updatePassword(newPassword);
        if (result?.error) {
            return set({ error: result.error });
        }
    }

}));
