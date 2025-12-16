import type { Notification } from "@/domain/types/Notification";
import type { ApiErrorResponse } from "@/errors/ApiErrorResponse.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";
import type {SendNotificationPayload} from "@/domain/interfaces/SendNotificationPayload.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const res = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            ...options.headers,
        },
    });

    // Ne pas parser le JSON pour les OPTIONS
    if (options.method === "OPTIONS") {
        return null as T;
    }

    let body: unknown = null;
    const contentType = res.headers.get("content-type");

    // Seulement parser si c'est du JSON
    if (contentType && contentType.includes("application/json")) {
        try {
            body = await res.json();
        } catch {
            // Ignore l'erreur de parsing
        }
    }

    if (!res.ok) {
        const message =
            body && typeof body === "object" && "error" in body
                ? (body as ApiErrorResponse).error
                : `Erreur API ${res.status}`;
        throw new Error(message);
    }

    return body as T;
}

/**
 * GET /notification
 * Récupère toutes les notifications de l'utilisateur connecté
 */
export async function fetchNotifications(): Promise<Notification[]> {
    return await apiFetch<Notification[]>("/notification");
}

/**
 * PATCH /notification/:id/read
 * Marque une notification comme lue
 */
export async function markAsRead(notificationId: string): Promise<void> {
    await apiFetch<void>(`/notification/${notificationId}/read`, {
        method: "PATCH",
    });
}

/**
 * DELETE /notification/:id
 * Supprime une notification
 */
export async function deleteNotification(notificationId: string): Promise<void> {
    await apiFetch<void>(`/notification/${notificationId}`, {
        method: "DELETE",
    });
}

/**
 * POST /notification/invitations/:idGroup/accept
 * Accepte une invitation à rejoindre un groupe
 */
export async function acceptGroupInvitation(idGroup: number): Promise<void> {
    await apiFetch<void>(`/notification/invitations/${idGroup}/accept`, {
        method: "POST",
    });
}

/**
 * POST /notification/invitations/:idGroup/decline
 * Refuse une invitation à rejoindre un groupe
 */
export async function declineGroupInvitation(idGroup: number): Promise<void> {
    await apiFetch<void>(`/notification/invitations/${idGroup}/decline`, {
        method: "POST",
    });
}

/**
 * POST /notification
 * Crée une nouvelle notification (message admin)
 */
export async function sendNotificationToUser(payload: SendNotificationPayload): Promise<void> {
    console.log('Envoi notification:', payload);
    await apiFetch<void>(`/notification`, {
        method: "POST",
        body: JSON.stringify({
            recipientId: payload.recipientId,
            type: payload.type || 'admin_message',
            title: payload.subject,
            message: payload.message,
        }),
    });
}