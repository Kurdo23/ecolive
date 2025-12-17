import { Outlet } from "react-router-dom";
import ResponsiveNavbar from "@/components/nav/ResponsiveNavbar.tsx";
import Breadcrumb from "@/components/ui/Breadcrumb.tsx";
import GlobalBackground from "@/components/GlobalBackground";

export default function AppShell() {
    return (
        <>
            <GlobalBackground />
            <div className="min-h-dvh text-foreground flex flex-col relative">
                <ResponsiveNavbar />
                <main className="flex-1 container mx-auto px-4 py-8">
                    <Breadcrumb />
                    <Outlet />
                </main>
                <footer className="border-t border-emerald-200/30 bg-white/40 backdrop-blur-sm py-6 text-sm text-gray-600 text-center">
                    © {new Date().getFullYear()} EcoLive ASBL - Ensemble pour un futur durable
                </footer>
            </div>
        </>
    );
}
