import { useNotificationStore } from "@/store/useNotificationStore";
import { NotificationItem } from "./NotificationItem";
import { Button } from "@/components/ui/button";
import { CheckCheck, Bell } from "lucide-react";

interface NotificationListProps {
  onClose: () => void;
}

/**
 * Liste des notifications affichée dans le popover
 */
export function NotificationList({ onClose }: NotificationListProps) {
  const { notifications, markAllAsRead } = useNotificationStore();
  const hasUnread = notifications.some(n => !n.isRead);

  return (
    <div className="flex flex-col h-full">
      {/* Header avec gradient subtil */}
      <div className="flex-shrink-0 flex items-center justify-between px-5 py-4 border-b-2 border-gray-100 bg-gradient-to-r from-[#112A46]/5 to-blue-50/30">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-[#112A46] flex items-center justify-center">
            <Bell className="w-4 h-4 text-white" />
          </div>
          <h3 className="font-bold text-lg text-[#112A46]">Notifications</h3>
        </div>

        {hasUnread && (
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllAsRead}
            className="text-xs hover:bg-white/80 transition-all border border-transparent hover:border-gray-200"
          >
            <CheckCheck className="w-4 h-4 mr-1.5" />
            Tout lire
          </Button>
        )}
      </div>

      {/* Liste avec scroll personnalisé */}
      <div className="overflow-y-auto flex-1 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent overscroll-contain">
        {notifications.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <Bell className="w-8 h-8 text-gray-300" />
            </div>
            <p className="text-sm font-medium text-gray-500">Aucune notification</p>
            <p className="text-xs text-gray-400 mt-1">Vous êtes à jour !</p>
          </div>
        ) : (
          <div>
            {notifications.map((notification, index) => (
              <div
                key={notification.id}
                style={{ animationDelay: `${index * 30}ms` }}
                className="animate-in fade-in slide-in-from-right-2 duration-300"
              >
                <NotificationItem
                  notification={notification}
                  onClose={onClose}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
