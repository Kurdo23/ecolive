import {supabase} from "@/api/supabaseClient.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

/**
 * Méthode qui initialise la session et renvoie une promesse de clean up la session lors d'une déconnexion
 */
export async function initializeSession() {

    const {data} = await supabase.auth.getSession();

    AuthSessionManager.setSession(data.session ?? null);

    const {data: listener} = supabase.auth.onAuthStateChange((_event, session) => {
        AuthSessionManager.setSession(session);
    });

    // return cleanup
    return () => listener.subscription.unsubscribe();
}

/**
 * Méthode permettant l'inscription d'un compte avec métadonnées
 *
 * @param email l'email de l'utilisateur
 * @param password le mot de passe de l'utilisateur
 * @param metadata les métadonnées utilisateur (nom, prénom, pseudo)
 */
export async function signUp(email: string, password: string, metadata?: {
    name: string;
    lastname: string;
    username: string;
}) {
    const {data, error} = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: metadata || {}
        }
    });

    if (error) return {error: error.message};

    return {
        session: data.session,
        userId: data.user?.id
    };
}

/** Connexion classique */
export async function signIn(email: string, password: string) {
    const {data, error} = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) return {error: error.message};

    AuthSessionManager.setSession(data.session)
}

/**
 * Update le mot de passe depuis la page ProfilPage
 *
 * @param newPassword le nouveau mot de passe
 */
export async function updatePassword(newPassword: string) {
    const {error} = await supabase.auth.updateUser({
        password: newPassword
    })

    if (error) {
        return {error: error.message}
    }
}

/** Connexion via Google OAuth */
export async function signInWithGoogle() {
    const {error} = await supabase.auth.signInWithOAuth({
        provider: "google"
    });

    if (error) return {error: error.message};
}

/** Déconnexion */
export async function logout() {
    const {error} = await supabase.auth.signOut();
    if (error) return {error: error.message};
}