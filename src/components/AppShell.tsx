import { Outlet } from "react-router-dom";
import ResponsiveNavbar from "@/components/nav/ResponsiveNavbar.tsx";
import AdminNavbar from "@/components/nav/AdminNavbar.tsx";
import Breadcrumb from "@/components/ui/Breadcrumb.tsx";
import GlobalBackground from "@/components/GlobalBackground";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { ProfileGuard } from "@/components/ProfileGuard.tsx";
import { Toaster } from "@/components/ui/sonner";
import { Snowfall } from "react-snowfall";

export default function AppShell() {
    const user = useUserStore((state) => state.currentUser);
    const isAdmin = user?.isadmin === true;

    return (
        <ProfileGuard>
            <GlobalBackground />
            <div className="min-h-dvh text-foreground flex flex-col relative">
                {isAdmin ? <AdminNavbar /> : <ResponsiveNavbar />}
                <main className="flex-1 container mx-auto px-4 py-8">
                    <Breadcrumb />
                    <Outlet />
                </main>
                <footer className="border-t border-emerald-200/30 bg-white/40 backdrop-blur-sm py-6 text-sm text-gray-600 text-center">
                    © {new Date().getFullYear()} EcoLive ASBL - Ensemble pour un futur durable
                </footer>
            </div>
            <Snowfall
                color="#ffffff"
                snowflakeCount={150}
                speed={[0.5, 1.5]}
                wind={[-0.5, 1.0]}
                radius={[0.5, 3.0]}
                style={{
                    position: 'fixed',
                    zIndex: 50,
                    pointerEvents: 'none',
                }}
            />
            <Toaster />
        </ProfileGuard>
    );
}
