import type { Notification } from "@/domain/types/Notification";
import type {SendNotificationPayload} from "@/domain/interfaces/SendNotificationPayload.ts";

/**
 * Interface pour le store Zustand de gestion des notifications
 */
export interface NotificationState {
  // Données principales
  notifications: Notification[];
  unreadCount: number;

  // États de chargement
  isLoading: boolean;
  isLoadingAction: boolean;

  // Erreurs
  error: string | null;

  // Actions
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  acceptGroupInvitation: (idGroup: number, notificationId: string) => Promise<void>;
  declineGroupInvitation: (idGroup: number, notificationId: string) => Promise<void>;
  sendNotification: (payload: SendNotificationPayload) => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;

  // Utilitaires
  clearError: () => void;
  resetStore: () => void;
}
