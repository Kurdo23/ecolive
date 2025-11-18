import React, { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthContextStore.ts";

interface AuthProviderProps {
    children: React.ReactNode;
}

/**
 * Le composant AuthProvider est un composant "Wrapper" on va englober notre application par ce composant, cela va permettre
 * d'avoir accès au conxtexte de la session de l'utilisateur dans l'entièreté de notre application
 *
 * @param children c'est le composant enfant du AuthProvider, dans notre cas il s'agira de notre composant App
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {

    /**
     * Je récupère la méthode d'initialisation de mon contexte de session
     */
    const initialize = useAuthStore((state) => state.initialize);

    /**
     * Le useEffect a un rôle précis, récupérer la promesse de démontage lors de l'initialisation de la session de l'utilisateur.
     */
    useEffect(() => {
        const cleanupPromise = initialize();

        /**
         * Si une promesse de désabonnement est arrivé à cause d'un reload (F5), ou autre. On récupère la méthode de
         * désabonnement (cleanup) et on l'appelle en suite
         */
        return () => {
            cleanupPromise.then((cleanup) => cleanup && cleanup());
        };
    }, [initialize]);
    return <>{children}</>;
};

