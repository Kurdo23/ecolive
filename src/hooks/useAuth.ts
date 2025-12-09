import { useSyncExternalStore } from 'react';
import AuthSessionManager from '@/api/AuthSessionManager';
import type { Session } from '@supabase/supabase-js';

/**
 * Hook personnalisé pour accéder à la session d'authentification
 * Utilise AuthSessionManager comme source de vérité unique
 *
 * @returns La session actuelle ou null
 */
export function useSession(): Session | null {
    return useSyncExternalStore(
        subscribe,
        () => AuthSessionManager.getSession(),
        () => null // Valeur par défaut côté serveur (SSR)
    );
}

/**
 * Hook pour obtenir le user ID de l'utilisateur connecté
 *
 * @returns Le user ID ou null si non connecté
 */
export function useUserId(): string | null {
    const session = useSession();
    return session?.user?.id ?? null;
}

/**
 * Hook pour obtenir le token d'accès
 *
 * @returns Le access token ou null
 */
export function useAccessToken(): string | null {
    const session = useSession();
    return session?.access_token ?? null;
}

/**
 * Hook pour vérifier si l'utilisateur est connecté
 *
 * @returns true si connecté, false sinon
 */
export function useIsAuthenticated(): boolean {
    const session = useSession();
    return session !== null;
}

// Système de souscription pour React
let listeners: Array<() => void> = [];
let currentSession = AuthSessionManager.getSession();

// Surveiller les changements de session
const checkSession = () => {
    const newSession = AuthSessionManager.getSession();
    if (newSession !== currentSession) {
        currentSession = newSession;
        listeners.forEach(listener => listener());
    }
};

// Vérifier périodiquement les changements (backup au cas où onAuthStateChange rate quelque chose)
setInterval(checkSession, 1000);

function subscribe(listener: () => void) {
    listeners.push(listener);
    return () => {
        listeners = listeners.filter(l => l !== listener);
    };
}

// Forcer la mise à jour quand AuthSessionManager change
const originalSetSession = AuthSessionManager.setSession.bind(AuthSessionManager);
AuthSessionManager.setSession = (session) => {
    const result = originalSetSession(session);
    checkSession();
    return result;
};
