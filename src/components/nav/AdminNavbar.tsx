import { useEffect, useState } from "react";
import {Home, BarChart3, LogIn, Menu, X, User, Users, Trophy, User2, AlertTriangle} from "lucide-react";
import { NavLink, Link } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthContextStore.ts";
import { NotificationBell } from "@/components/notifications";
import { useUserStore } from "@/store/useUserRepoStore.ts";
import { useIsAuthenticated } from "@/hooks/useAuth.ts";

const NAV_ADMIN = [
    { to: "/", label: "Accueil", icon: Home },
    { to: "/admin-dashboard", label: "Dashboard Admin", icon: BarChart3 },
    { to: "/user-management", label: "Gestion utilisateurs", icon: User },
    { to: "/reports-management", label: "Signalements", icon: AlertTriangle },
    { to: "/group-management", label: "Gestion communautés", icon: Users },
    { to: "/ranking", label: "Classement", icon: Trophy },
];

export default function AdminNavbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    const isAuthenticated = useIsAuthenticated();
    const user = useUserStore((state) => state.currentUser);
    const logOut = useAuthStore((state) => state.logOut);

    useEffect(() => {
        const onScroll = () => {
            const st = window.pageYOffset;
            setIsScrolled(st > 50);
            if (st > 50) setIsExpanded(false);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const shellBase = "fixed top-4 z-50 transition-all duration-300 ease-in-out";
    const full = "left-4 right-4 bg-white shadow-md px-6 py-4 rounded-2xl";
    const pill = "left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm shadow-lg rounded-full px-4 py-2 w-auto";

    const hoverPill =
        "flex items-center gap-2 text-sm px-3 py-1.5 rounded-full text-gray-700 transition-colors hover:bg-gray-100";

    return (
        <>
            <nav className={`${shellBase} ${isScrolled && !isExpanded ? pill : full}`}>
                <div className="flex items-center justify-between gap-4">
                    <Link to="/" className="flex items-center gap-2 font-bold text-[#112A46] hover:opacity-80 transition-opacity group">
                        <img
                            src="/favicon.png"
                            alt="EcoLive Logo"
                            className={`rounded-lg shadow-md group-hover:scale-105 transition-all duration-300 object-contain bg-white p-1 flex-shrink-0 ${
                                isScrolled && !isExpanded ? 'h-8 w-8' : 'h-12 w-12'
                            }`}
                        />
                        <span className={`tracking-tight whitespace-nowrap transition-all duration-300 ${
                            isScrolled && !isExpanded ? 'text-base' : 'text-xl'
                        }`}>
                            Eco<span className={`text-emerald-600 transition-all duration-300 ${
                                isScrolled && !isExpanded ? 'inline-block w-0 overflow-hidden opacity-0' : 'inline-block w-auto opacity-100'
                            }`}>Live</span><span className="ml-1 text-sm text-orange-600">Admin</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-6">
                        {NAV_ADMIN.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                className={({ isActive }) =>
                                    isActive
                                        ? "flex items-center gap-2 text-sm px-3 py-1.5 rounded-full bg-[#112A46] text-white font-semibold transition-colors shadow-sm"
                                        : hoverPill
                                }
                            >
                                <Icon className="w-5 h-5" />
                                {label}
                            </NavLink>
                        ))}

                        <div className="h-5 w-px bg-gray-200" />

                        {isAuthenticated && user ? (
                            <>
                                <NotificationBell />
                                <NavLink to="/profil" className={hoverPill}>
                                    <User2 className="w-5 h-5" /> Profil
                                </NavLink>
                                <NavLink to="/"
                                         onClick={logOut}
                                         className={`${hoverPill} flex items-center gap-2`}
                                >
                                    <LogIn className="w-5 h-5" /> Se déconnecter
                                </NavLink>
                            </>
                        ) : null}
                    </div>

                    {/* Mobile toggle */}
                    <button
                        className="md:hidden p-2 rounded-full hover:bg-gray-100"
                        onClick={() => setIsExpanded(!isExpanded)}
                        aria-label="Menu"
                    >
                        {isExpanded ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {/* Mobile menu */}
                <div
                    className={`md:hidden grid transition-all duration-300 overflow-hidden ${
                        isExpanded ? "grid-rows-[1fr] mt-3" : "grid-rows-[0fr]"
                    }`}
                >
                    <div className="overflow-hidden rounded-xl bg-white shadow p-3">
                        <div className="flex flex-col gap-2">
                            {NAV_ADMIN.map(({ to, label, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    onClick={() => setIsExpanded(false)}
                                    className={({ isActive }) =>
                                        isActive
                                            ? "flex items-center gap-2 px-3 py-2 rounded-lg bg-[#112A46] text-white font-semibold transition-colors"
                                            : "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-black hover:bg-gray-100"
                                    }
                                >
                                    <Icon className="w-5 h-5" /> {label}
                                </NavLink>
                            ))}

                            <div className="h-px bg-gray-200 my-2" />

                            {isAuthenticated && user ? (
                                <>
                                    {/* Notifications en mobile */}
                                    <div className="px-3 py-2">
                                        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                                            <span>Notifications</span>
                                        </div>
                                        <NotificationBell />
                                    </div>

                                    <div className="h-px bg-gray-200 my-2" />

                                    <NavLink
                                        to="/profil"
                                        onClick={() => setIsExpanded(false)}
                                        className={({ isActive }) =>
                                            isActive
                                                ? "flex items-center gap-2 px-3 py-2 rounded-lg bg-[#112A46] text-white font-semibold transition-colors"
                                                : "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-black hover:bg-gray-100"
                                        }
                                    >
                                        <User2 className="w-5 h-5" /> Profil
                                    </NavLink>
                                    <button
                                        onClick={() => {
                                            logOut();
                                            setIsExpanded(false);
                                        }}
                                        className="px-3 py-2 rounded-lg flex items-center gap-2 text-black hover:bg-gray-100 transition-colors w-full text-left"
                                    >
                                        <LogIn className="w-5 h-5" /> Se déconnecter
                                    </button>
                                </>
                            ) : null}
                        </div>
                    </div>
                </div>
            </nav>
            <div className="h-20 md:h-24" aria-hidden="true" />
        </>
    );
}
