// src/domain/auth/AuthService.ts
import { supabase } from "@/api/supabaseClient.ts";
import type { Session } from "@supabase/supabase-js";

class AuthService {



    /** Initialise la session + retourne le cleanup du listener lors du désabonnement (F5 ou logout) */
    async initializeSession(): Promise<{
        session: Session | null;
        unsubscribe: () => void;
    }> {
        const { data } = await supabase.auth.getSession();

        const { data: listener } = supabase.auth.onAuthStateChange(() => {});

        return {
            session: data.session,
            unsubscribe: () => listener.subscription.unsubscribe()
        };
    }


    /** Inscription via email */
    async signUp(email: string, password: string) {
        const { data, error } = await supabase.auth.signUp({ email, password });

        if (error) return { error: error.message };

        return {
            session: data.session,
            userId: data.user?.id
        };
    }

    /** Connexion classique */
    async signIn(email: string, password: string) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) return { error: error.message };

        return { session: data.session };
    }

    /**
     * Update le mot de passe depuis la page ProfilPage
     *
     * @param newPassword le nouveau mot de passe
     */
    async updatePassword(newPassword: string){
        const {error} = await supabase.auth.updateUser({
            password: newPassword
        })

        if(error){
            return {error: error.message}
        }
    }

    /** Connexion via Google OAuth */
    async signInWithGoogle() {
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google"
        });

        if (error) return { error: error.message };
    }

    /** Déconnexion */
    async logout() {
        const { error } = await supabase.auth.signOut();
        if (error) return { error: error.message };
    }
}

export const authService = new AuthService();
