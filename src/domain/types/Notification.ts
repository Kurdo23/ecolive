import type { NotificationType } from "./NotificationType";

/**
 * Données spécifiques pour une invitation de groupe
 */
export interface GroupInvitationData {
  idGroup: number;
  groupName: string;
  invitedBy: string;
  inviterName: string;
}

/**
 * Données génériques pour les notifications liées aux groupes
 */
export interface GroupNotificationData {
  idGroup: number;
  groupName: string;
}

/**
 * Interface principale pour une notification
 */
export interface Notification {
  id: string;
  idUser: string;
  type: NotificationType;
  title: string;
  message: string;
  data: GroupInvitationData | GroupNotificationData | Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}
