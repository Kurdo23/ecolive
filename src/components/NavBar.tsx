import { Link, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
export default function MainNav() {
    return (
        <header className="sticky top-0 z-40 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
            <div className="container mx-auto px-4 h-14 flex items-center justify-between">
                <Link to="/" className="font-semibold">EcoLive</Link>
                <nav className="flex items-center gap-6 text-sm">
                    <NavLink to="/ranking" className="hover:underline">Classement</NavLink>
                    <NavLink to="/signup" className="hover:underline">S’inscrire</NavLink>
                    <NavLink to="/login" className="hover:underline">Se connecter</NavLink>
                    <Button asChild><Link to="/signup">Commencer</Link></Button>
                </nav>
            </div>
            <Separator />
        </header>
    );
}
