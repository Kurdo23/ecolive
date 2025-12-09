import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNotificationStore } from "@/store/useNotificationStore";
import { NotificationList } from "./NotificationList";

/**
 * Composant cloche de notifications à placer dans la navbar
 * Affiche un badge avec le nombre de notifications non lues
 */
export function NotificationBell() {
    const { unreadCount, fetchNotifications } = useNotificationStore();
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLDivElement>(null);
    const [touchStart, setTouchStart] = useState(0);
    const [touchEnd, setTouchEnd] = useState(0);

    // Détecter si on est sur mobile
    useEffect(() => {
        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    // Charger les notifications au montage et toutes les 30 secondes
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 30000); // 30 secondes
        return () => clearInterval(interval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // On ne met pas fetchNotifications dans les deps pour éviter les appels infinis

    // Bloquer le scroll du body quand le panel mobile est ouvert
    useEffect(() => {
        if (isOpen && isMobile) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen, isMobile]);

    // Fermer quand on clique à l'extérieur (desktop uniquement)
    useEffect(() => {
        if (isMobile) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                panelRef.current &&
                !panelRef.current.contains(event.target as Node) &&
                buttonRef.current &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen, isMobile]);

    // Gestion du swipe pour fermer sur mobile
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchStart(e.touches[0].clientY);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.touches[0].clientY);
    };

    const handleTouchEnd = () => {
        // Si swipe vers le bas de plus de 100px, fermer
        if (touchStart - touchEnd < -100) {
            setIsOpen(false);
        }
        setTouchStart(0);
        setTouchEnd(0);
    };

    return (
        <div className="relative">
            <div ref={buttonRef}>
                <Button
                    variant="ghost"
                    size="icon"
                    className={`relative transition-all hover:bg-gray-100 ${
                        isOpen ? "bg-gray-100" : ""
                    }`}
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <Bell
                        className={`h-5 w-5 transition-all ${
                            unreadCount > 0 ? "text-[#112A46] animate-wiggle" : "text-gray-600"
                        }`}
                    />
                    {unreadCount > 0 && (
                        <Badge
                            className="absolute -top-1 -right-1 h-5 min-w-[20px] flex items-center justify-center p-0 px-1 bg-red-500 text-white border-2 border-white shadow-lg animate-in zoom-in duration-300 font-semibold text-xs"
                            variant="destructive"
                        >
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </Badge>
                    )}
                </Button>
            </div>

            {isOpen && !isMobile && (
                <>
                    {/* Backdrop avec blur léger (desktop) */}
                    <div
                        className="fixed inset-0 bg-black/5 backdrop-blur-[2px] z-[9998]"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Panel de notifications (desktop) */}
                    <div
                        ref={panelRef}
                        className="absolute right-0 top-full mt-3 w-[420px] bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-[9999] animate-in slide-in-from-top-2 fade-in duration-200 overflow-hidden max-h-[600px]"
                    >
                        <NotificationList onClose={() => setIsOpen(false)} />
                    </div>
                </>
            )}

            {/* Panel mobile via portail */}
            {isOpen && isMobile && createPortal(
                <div className="fixed inset-0 z-[10000]">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Panel - slides from bottom */}
                    <div
                        ref={panelRef}
                        className="absolute inset-x-0 bottom-0 top-auto max-h-[90vh] bg-white rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300 flex flex-col overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        {/* Handle bar pour indiquer qu'on peut fermer */}
                        <div
                            className="flex justify-center py-3 border-b border-gray-200 bg-white cursor-pointer"
                            onClick={() => setIsOpen(false)}
                        >
                            <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
                        </div>

                        <div className="flex-1 overflow-hidden">
                            <NotificationList onClose={() => setIsOpen(false)} />
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
}