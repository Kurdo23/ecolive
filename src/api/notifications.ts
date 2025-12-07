import type { Notification } from "@/domain/types/Notification";
import type { ApiErrorResponse } from "@/errors/ApiErrorResponse.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";
const API_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "";

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${path}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${API_ANON_KEY}`,
            "Content-Type": "application/json",
        },
        ...options,
    });

    let body: unknown = null;
    try {
        body = await res.json();
    } catch {
        // 204 No Content
    }

    if (!res.ok) {
        const message =
            body && typeof body === "object" && "error" in body
                ? (body as ApiErrorResponse).error
                : `Erreur API ${res.status}`;
        console.error("❌ [notifications] Erreur:", message);
        throw new Error(message);
    }

    return body as T;
}

/**
 * GET /notifications
 * Récupère toutes les notifications de l'utilisateur connecté
 */
export async function fetchNotifications(): Promise<Notification[]> {
    return await apiFetch<Notification[]>("/notifications");
}

/**
 * PATCH /notifications/:id/read
 * Marque une notification comme lue
 */
export async function markAsRead(notificationId: string): Promise<void> {
    await apiFetch<void>(`/notifications/${notificationId}/read`, {
        method: "PATCH",
    });
}

/**
 * POST /notifications/invitations/:idGroup/accept
 * Accepte une invitation à rejoindre un groupe
 */
export async function acceptGroupInvitation(idGroup: number): Promise<void> {
    await apiFetch<void>(`/notifications/invitations/${idGroup}/accept`, {
        method: "POST",
    });
}

/**
 * POST /notifications/invitations/:idGroup/decline
 * Refuse une invitation à rejoindre un groupe
 */
export async function declineGroupInvitation(idGroup: number): Promise<void> {
    await apiFetch<void>(`/notifications/invitations/${idGroup}/decline`, {
        method: "POST",
    });
}
