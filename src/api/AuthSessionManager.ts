import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/api/supabaseClient.ts";

class AuthSessionManager {
    private static _session: Session | null = null;

    static setSession(session: Session | null) {
        return this._session = session;
    }

    static getSession(): Session | null {
        return this._session;
    }

    static getAccessToken(): string | null {
        return this._session?.access_token ?? null;
    }

    /**
     * Récupère le token d'accès de manière asynchrone.
     * Si le token n'est pas en mémoire, va le chercher directement dans Supabase.
     * Cette méthode garantit la disponibilité du token même si la session n'est pas encore initialisée.
     */
    static async getAccessTokenAsync(): Promise<string> {
        // Si le token est déjà en mémoire, le retourner
        if (this._session?.access_token) {
            return this._session.access_token;
        }

        // Sinon, aller chercher la session dans Supabase
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session?.access_token) {
            throw new Error("Token d'authentification non disponible");
        }

        // Mettre à jour la session en mémoire
        this.setSession(data.session);

        return data.session.access_token;
    }

    static getUserId(): string | null {
        return this._session?.user?.id ?? null;
    }

    /**
     * Récupère l'ID utilisateur de manière asynchrone.
     * Si la session n'est pas en mémoire, va la chercher directement dans Supabase.
     * Cette méthode garantit la disponibilité de l'ID même si la session n'est pas encore initialisée.
     */
    static async getUserIdAsync(): Promise<string> {
        // Si l'ID est déjà en mémoire, le retourner
        if (this._session?.user?.id) {
            return this._session.user.id;
        }

        // Sinon, aller chercher la session dans Supabase
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session?.user?.id) {
            throw new Error("Utilisateur non authentifié");
        }

        // Mettre à jour la session en mémoire
        this.setSession(data.session);

        return data.session.user.id;
    }
}

export default AuthSessionManager;
