import { create } from 'zustand';
import {
  fetchNotifications as apiFetchNotifications,
  markAsRead as apiMarkAsRead,
  deleteNotification as apiDeleteNotification,
  acceptGroupInvitation as apiAcceptInvitation,
  declineGroupInvitation as apiDeclineInvitation,
  sendNotificationToUser as apiSendNotification,
} from "@/api/notifications";
import type { NotificationState } from "@/domain/interfaces/NotificationState";
import type {SendNotificationPayload} from "@/domain/interfaces/SendNotificationPayload.ts";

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

  deleteNotification: async (notificationId: string) => {
    try {
      await apiDeleteNotification(notificationId);
      set((state) => ({
        notifications: state.notifications.filter(n => n.id !== notificationId),
        unreadCount: Math.max(0, state.unreadCount - (state.notifications.find(n => n.id === notificationId && !n.isRead) ? 1 : 0)),
      }));
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      throw error;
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
    set({ isLoadingAction: true, error: null });
    try {
      await apiDeclineInvitation(idGroup);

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
      console.error("Erreur lors du refus:", error);
      set({ error: message, isLoadingAction: false });
      throw error;
    }
  },

  sendNotification: async (payload: SendNotificationPayload) => {
    set({ isLoadingAction: true, error: null });
    try {
      await apiSendNotification(payload);
      set({ isLoadingAction: false });
    } catch (error) {
      const message = error instanceof Error
          ? error.message
          : "Erreur lors de l'envoi de la notification";
      console.error('Erreur sendNotification:', error);
      set({ error: message, isLoadingAction: false });
      throw error;
    }
  },

  // Réinitialiser les erreurs
  clearError: () => {
    set({ error: null });
  },

  // Réinitialiser les erreurs
  resetStore: () => {
    set(initialState);
  },
}));