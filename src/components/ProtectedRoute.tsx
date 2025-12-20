import { Navigate } from "react-router-dom";
import { useIsAuthenticated } from "@/hooks/useAuth.ts";
import { useUserStore } from "@/store/useUserRepoStore.ts";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const isAuthenticated = useIsAuthenticated();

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
    const user = useUserStore((state) => state.currentUser);
    const isAdmin = user?.isadmin === true;

    if (!isAuthenticated) {
        return <Navigate to="/signin" replace />;
    }

    if (!isAdmin) {
        return <Navigate to="/" replace />;
    }

    return <>{children}</>;
}
