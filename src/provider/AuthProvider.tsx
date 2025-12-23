import React, { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";

interface AuthProviderProps {
    children: React.ReactNode;
}

/**
 * Le composant AuthProvider est un composant "Wrapper" on va englober notre application par ce composant, cela va permettre
 * d'initialiser la session et de la détruire lors d'une déconnexion
 *
 * @param children c'est le composant enfant du AuthProvider, dans notre cas il s'agira de notre composant App
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {

    const initializeSession = useAuthStore((state) => state.initialize);
    const fetchUser = useUserStore((state) => state.fetchUser);

    /**
     * Le useEffect a un rôle précis, récupérer la promesse de démontage lors de l'initialisation de la session de l'utilisateur.
     */
    useEffect(() => {
        let cleanup: null | (() => void) = null;

        initializeSession().then((fn) => {
            cleanup = fn;
            // Charger le profil utilisateur après initialisation de la session
            fetchUser().catch(err => console.error('Erreur chargement profil:', err));
        });

        /**
         * Si une promesse de désabonnement est arrivé à cause d'un reload (F5), ou autre. On récupère la méthode de
         * désabonnement (cleanup) et on l'appelle en suite
         */
        return () => {
            if (cleanup) cleanup();
        };
    }, [initializeSession, fetchUser]);

    return children;

};

