import { Outlet } from "react-router-dom";
import ResponsiveNavbar from "@/components/nav/ResponsiveNavbar.tsx";
import Breadcrumb from "@/components/ui/Breadcrumb.tsx";

export default function AppShell() {
    return (
        <div className="min-h-dvh bg-background text-foreground flex flex-col">
            <ResponsiveNavbar />
            <main className="flex-1 container mx-auto px-4 py-8">
                <Breadcrumb />
                <Outlet />
            </main>
            <footer className="border-t py-6 text-sm text-muted-foreground text-center">
                © {new Date().getFullYear()} EcoLive ASBL - Ensemble pour un futur durable
            </footer>
        </div>
    );
}
