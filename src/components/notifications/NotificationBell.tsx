import { useEffect, useState, useRef } from "react";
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
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Charger les notifications au montage et toutes les 30 secondes
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // 30 secondes
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // On ne met pas fetchNotifications dans les deps pour éviter les appels infinis

  // Fermer quand on clique à l'extérieur
  useEffect(() => {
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
  }, [isOpen]);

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

      {isOpen && (
        <>
          {/* Backdrop avec blur léger */}
          <div
            className="fixed inset-0 bg-black/5 backdrop-blur-[2px] z-[9998]"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel de notifications */}
          <div
            ref={panelRef}
            className="absolute right-0 top-full mt-3 w-[420px] bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-[9999] animate-in slide-in-from-top-2 fade-in duration-200 overflow-hidden"
          >
            <NotificationList onClose={() => setIsOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
}
