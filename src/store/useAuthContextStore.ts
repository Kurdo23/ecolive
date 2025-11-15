import { create } from "zustand";
import { supabase } from "@/api/supabaseClient.ts";
import type { Session } from "@supabase/supabase-js";

interface AuthState {
    error: string | null;
    session: Session | null;
    initialize: () => Promise<() => void>;
    signIn: (email: string, password: string) => void;
    signUp: (email: string, password: string) => Promise<string | undefined>;
    signInWithGoogle: () => void;
    logOut: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({

    // Les erreurs liés au système de connexion
    error: null,

    // La session de l'utilisateur (initialisé à null)
    session: null,

    // Méthode appelé lors du lancement de l'application
    initialize: async () => {

        /**
         * Pourquoi faire un getSession lors du lancement de l'app web ? Car lorsqu'une connexion a eu lieu précédement
         * un acces token de connexion a été attribué et est stocké dans le LocalStorage du site, cela permet d'éviter
         * de devoir se reconnecter dès que l'utilisateur quitte le site et y reviens directement.
         */
        const { data } = await supabase.auth.getSession();
        set({ session: data.session });

        /**
         * Un listener qui va mettre à jour la session quand l'utilisateur se déconnecte ou qu'un update de donnée à lieu.
         */
        const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
            set({ session });
        });

        /**
         * Méthode important pour éviter les fuites de session, lorsque l'utilisateur se déconnecte, un désabonnement
         * sur l'écoute de l'état de la session de l'utilistaeur a lieu. Sinon on pourrait avoir des abonnements qui
         * existent toujours en cache et donc avoir des incohérences dans les sessions des utilisateurs en terme de données.
         *
         * Cette méthode est récupéré dans le Provider lors de l'appel a Initialize
         */
        return () => {
            listener.subscription.unsubscribe();
        };
    },

    /**
     * Méthode de création de compte utilisateur avec un mail, un mot de passe et un pseudonyme
     *
     * @param email le mail de l'utilisateur
     * @param password le mot de pase de l'utilisateur
     */
    signUp: async (email: string, password: string) => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password
            });
            if (error) {
                set({ error: error.message });
                return;
            }
            set({ session: data.session, error: null });

            return data.user?.id;
        } catch (err) {
            set({ error: (err as Error).message || "Erreur inattendue lors de la création du compte" });
        }
    },

    /**
     * Connexion classique via adresse mail et mot de passe
     *
     * @param email mail de l'utilisateur
     * @param password mot de passe de l'utilisateur
     */
    signIn: async (email: string, password: string) => {
        try {
            const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
            if (signInError) {
                set({ error: signInError.message });
                return;
            }
            set({ session: data.session, error: null });
        } catch (err) {
            set({ error: (err as Error).message || "Erreur inattendue" });
        }
    },


    /**
     * Connexion via le provider Google.
     *
     * Détail important, nous n'assignons pas la session dans la variable session car Google ne permet pas de manipuler la
     * session, pas de panique le listener onAuthStateChange s'en occupe et met à jours la session dans la variable
     * session lors de la connexion via Google.
     */
    signInWithGoogle: async () => {
        try {
            const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
            if (error) {
                set({ error: error.message });
                return;
            }
            set({ error: null });
        } catch (err) {
            set({ error: (err as Error)?.message || "Erreur OAuth inattendue" });
        }
    },

    /**
     * Méthode permettant la déconexion, on va mettre la session a null
     */
    logOut: async () => {
        try {
            await supabase.auth.signOut();
            set({ session: null, error: null });
        } catch (err) {
            set({ error: (err as Error)?.message || "Erreur lors de la déconnexion" });
        }
    }
}));
