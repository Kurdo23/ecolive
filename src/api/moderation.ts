import type {PendingRequest} from "@/domain/types/PendingRequest.ts";
import type {UserSearchResult} from "@/domain/types/UserSearchResult.ts";
import type {ApiErrorResponse} from "@/errors/ApiErrorResponse.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = AuthSessionManager.getAccessToken();

    if (!token) {
        throw new Error("Token d'authentification non disponible");
    }

    const res = await fetch(`${API_BASE_URL}${path}`, {
        method : "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        ...options,
    });

    let body: unknown = null;
    try {
        body = await res.json();
    } catch {
        // 204
    }

    console.log("🔍 [apiFetch] Response status:", res.status, "Body:", body);

    if (!res.ok) {
        const message =
            body && typeof body === "object" && "error" in body
                ? (body as ApiErrorResponse).error
                : `Erreur API ${res.status}`;
        console.error("❌ [apiFetch] Erreur:", message);
        throw new Error(message);
    }

    return body as T;
}

/**
 * GET /moderation/groups/:id/pending-requests
 * Récupère la liste des demandes d'adhésion en attente pour un groupe
 */
export async function fetchPendingRequests(idGroup: number): Promise<PendingRequest[]> {
    console.log("🔍 [fetchPendingRequests] Appel pour le groupe:", idGroup);
    console.log("🔍 [fetchPendingRequests] URL:", `${API_BASE_URL}/moderation/groups/${idGroup}/pending-requests`);
    const result = await apiFetch<PendingRequest[]>(`/moderation/groups/${idGroup}/pending-requests`);
    console.log("✅ [fetchPendingRequests] Résultat:", result);
    return result;
}

/**
 * POST /moderation/groups/:id/approve-member
 * Approuve la demande d'adhésion d'un utilisateur
 * + userId dans le body + moderatorId (l'admin qui approuve)
 */
export async function approveMember(idGroup: number, userId: string): Promise<void> {
    const moderatorId = AuthSessionManager.getUserId();

    if (!moderatorId) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/moderation/groups/${idGroup}/approve-member`, {
        method: "POST",
        body: JSON.stringify({ userId, moderatorId }),
    });
}

/**
 * POST /moderation/groups/:id/reject-member
 * Rejette la demande d'adhésion d'un utilisateur
 * + userId dans le body + moderatorId (l'admin qui rejette)
 */
export async function rejectMember(idGroup: number, userId: string): Promise<void> {
    const moderatorId = AuthSessionManager.getUserId();

    if (!moderatorId) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/moderation/groups/${idGroup}/reject-member`, {
        method: "POST",
        body: JSON.stringify({ userId, moderatorId }),
    });
}

/**
 * POST /moderation/groups/:id/kick-member
 * Expulse un membre du groupe
 * + userId dans le body (membre à expulser) + moderatorId (l'admin qui expulse)
 */
export async function kickMember(idGroup: number, userId: string): Promise<void> {
    const moderatorId = AuthSessionManager.getUserId();

    if (!moderatorId) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/moderation/groups/${idGroup}/kick-member`, {
        method: "POST",
        body: JSON.stringify({ userId, moderatorId }),
    });
}

/**
 * POST /moderation/groups/:id/toggle-moderator
 * Promouvoir ou rétrograder un membre en tant que modérateur
 * + userId dans le body + isModerator (nouveau statut) + moderatorId (l'admin qui effectue l'action)
 */
export async function toggleModerator(
    idGroup: number,
    userId: string,
    isModerator: boolean
): Promise<void> {
    const moderatorId = AuthSessionManager.getUserId();

    if (!moderatorId) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/moderation/groups/${idGroup}/toggle-moderator`, {
        method: "POST",
        body: JSON.stringify({ userId, isModerator, moderatorId }),
    });
}

/**
 * GET /moderation/groups/:id/search-users?q=username
 * Recherche des utilisateurs qui ne sont pas déjà membres du groupe
 */
export async function searchUsers(idGroup: number, query: string): Promise<UserSearchResult[]> {
    if (!query.trim()) {
        return [];
    }

    return await apiFetch<UserSearchResult[]>(
        `/moderation/groups/${idGroup}/search-users?q=${encodeURIComponent(query)}`
    );
}

/**
 * POST /moderation/groups/:id/invite-user
 * Invite un utilisateur à rejoindre le groupe
 */
export async function inviteUserToGroup(idGroup: number, userId: string): Promise<void> {
    const invitedBy = AuthSessionManager.getUserId();

    if (!invitedBy) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/moderation/groups/${idGroup}/invite-user`, {
        method: "POST",
        body: JSON.stringify({ userId, invitedBy }),
    });
}
