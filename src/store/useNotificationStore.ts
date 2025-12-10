import { create } from 'zustand';
import {
  fetchNotifications as apiFetchNotifications,
  markAsRead as apiMarkAsRead,
  acceptGroupInvitation as apiAcceptInvitation,
  declineGroupInvitation as apiDeclineInvitation,
} from "@/api/notifications";
import type { NotificationState } from "@/domain/interfaces/NotificationState";

const initialState = {
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  isLoadingAction: false,
  error: null,
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
  ...initialState,

  // Récupérer toutes les notifications
  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const notifications = await apiFetchNotifications();
      const unreadCount = notifications.filter(n => !n.isRead).length;
      set({ notifications, unreadCount, isLoading: false });
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Erreur lors du chargement des notifications";
      console.error(error);
      set({ error: message, isLoading: false });
    }
  },

  // Marquer une notification comme lue
  markAsRead: async (notificationId: string) => {
    try {
      await apiMarkAsRead(notificationId);
      set((state) => ({
        notifications: state.notifications.map(n =>
          n.id === notificationId ? { ...n, isRead: true } : n
        ),
        unreadCount: Math.max(0, state.unreadCount - 1),
      }));
    } catch (error) {
      console.error("Erreur lors du marquage comme lu:", error);
    }
  },

  // Marquer toutes les notifications comme lues
  markAllAsRead: async () => {
    try {
      const { notifications } = get();
      const unreadIds = notifications.filter(n => !n.isRead).map(n => n.id);

      await Promise.all(unreadIds.map(id => apiMarkAsRead(id)));

      set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, isRead: true })),
        unreadCount: 0,
      }));
    } catch (error) {
      console.error("Erreur lors du marquage de toutes comme lues:", error);
    }
  },

  // Accepter une invitation de groupe
  acceptGroupInvitation: async (idGroup: number, notificationId: string) => {
    set({ isLoadingAction: true, error: null });
    try {
      await apiAcceptInvitation(idGroup);

      // Retirer la notification de la liste
      set((state) => ({
        notifications: state.notifications.filter(n => n.id !== notificationId),
        unreadCount: Math.max(0, state.unreadCount - 1),
        isLoadingAction: false,
      }));
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Erreur lors de l'acceptation";
      console.error(error);
      set({ error: message, isLoadingAction: false });
      throw error;
    }
  },

  // Refuser une invitation de groupe
  declineGroupInvitation: async (idGroup: number, notificationId: string) => {
    console.log("🏪 Store: declineGroupInvitation appelée", { idGroup, notificationId });
    set({ isLoadingAction: true, error: null });
    try {
      console.log("🏪 Store: Appel de l'API de refus");
      await apiDeclineInvitation(idGroup);

      console.log("🏪 Store: API réussie, retrait de la notification");
      // Retirer la notification de la liste
      set((state) => ({
        notifications: state.notifications.filter(n => n.id !== notificationId),
        unreadCount: Math.max(0, state.unreadCount - 1),
        isLoadingAction: false,
      }));
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : "Erreur lors du refus";
      console.error("🏪 Store: Erreur lors du refus:", error);
      set({ error: message, isLoadingAction: false });
      throw error;
    }
  },

  // Réinitialiser les erreurs
  clearError: () => {
    set({ error: null });
  },

  // Réinitialiser le store
  resetStore: () => {
    set(initialState);
  },
}));
