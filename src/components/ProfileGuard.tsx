import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUserStore } from "@/store/useUserRepoStore.ts";

interface ProfileGuardProps {
    children: React.ReactNode;
}

/**
 * Composant guard qui redirige les utilisateurs avec profil bloqué
 * vers la page de modification forcée
 */
export function ProfileGuard({ children }: ProfileGuardProps) {
    const currentUser = useUserStore((state) => state.currentUser);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Ne pas rediriger si on est déjà sur la page de modification forcée
        if (location.pathname === '/force-profile-edit') {
            return;
        }

        if (currentUser?.profile_modification_required) {
            navigate('/force-profile-edit', {
                state: { reason: currentUser.profile_modification_reason },
                replace: true
            });
        }
    }, [currentUser, navigate, location]);

    return <>{children}</>;
}
