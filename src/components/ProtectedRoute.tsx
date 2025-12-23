import { Navigate } from "react-router-dom";
import { useIsAuthenticated } from "@/hooks/useAuth.ts";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const isAuthenticated = useIsAuthenticated();
    const isInitializing = useAuthStore((state) => state.isInitializing);

    // Attendre que l'initialisation soit terminée avant de vérifier l'authentification
    if (isInitializing) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/signin" replace />;
    }

    return <>{children}</>;
}

interface AdminRouteProps {
    children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
    const isAuthenticated = useIsAuthenticated();
    const isInitializing = useAuthStore((state) => state.isInitializing);
    const user = useUserStore((state) => state.currentUser);
    const isAdmin = user?.isadmin === true;

    // Attendre que l'initialisation soit terminée
    if (isInitializing) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/signin" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}
