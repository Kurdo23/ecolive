import type{ Group } from "@/domain/interfaces/Group.ts";
import type{ GroupWithRelations } from "@/domain/interfaces/GroupWithRelations.ts";
import type{ CreateGroupPayload } from "@/domain/types/CreateGroupPayload.ts";
import type{ JoinStatus } from "@/domain/types/JoinStatus.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";
import type {ApiErrorResponse} from "@/errors/ApiErrorResponse.ts";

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

    if (!res.ok) {
        // Log des erreurs 401 pour déboguer
        if (res.status === 401) {
            console.error("[API Groups] Erreur 401 - Token:", token ? "présent" : "absent", "Path:", path);
        }

        const message =
            body && typeof body === "object" && "error" in body
                ? (body as ApiErrorResponse).error
                : `Erreur API ${res.status}`;
        throw new Error(message);
    }

    return body as T;
}

/**
 * GET /groups
 */
export async function fetchGroups(): Promise<Group[]> {
    return apiFetch<Group[]>("/groups");
}

/**
 * GET /groups/:id
 */
export async function fetchGroupById(
    idGroup: number
): Promise<GroupWithRelations> {
    return apiFetch<GroupWithRelations>(`/groups/${idGroup}`);
}

/**
 * POST /groups
 * + userId dans le body (utilisateur créateur)
 */
export async function createGroup(
    payload: CreateGroupPayload
): Promise<Group> {
    const userId = AuthSessionManager.getUserId();

    if (!userId) {
        throw new Error("Utilisateur non authentifié");
    }

    return apiFetch<Group>("/groups", {
        method: "POST",
        body: JSON.stringify({
            ...payload,
            userId,
        }),
    });
}

/**
 * POST /groups/:id/join
 * + userId dans le body
 * La fonction edge renvoie { status: "member" | "pending" }
 */
export async function joinGroup(idGroup: number): Promise<JoinStatus> {
    const userId = AuthSessionManager.getUserId();

    if (!userId) {
        throw new Error("Utilisateur non authentifié");
    }

    const result = await apiFetch<{ status: JoinStatus }>(
        `/groups/${idGroup}/join`,
        {
            method: "POST",
            body: JSON.stringify({ userId }),
        }
    );

    return result.status;
}

/**
 * POST /groups/:id/leave
 * + userId dans le body
 * + newModeratorId (optionnel) : promouvoir ce membre avant de partir
 */
export async function leaveGroup(idGroup: number, newModeratorId?: string): Promise<void> {
    const userId = AuthSessionManager.getUserId();

    if (!userId) {
        throw new Error("Utilisateur non authentifié");
    }

    await apiFetch<unknown>(`/groups/${idGroup}/leave`, {
        method: "POST",
        body: JSON.stringify({ userId, newModeratorId }),
    });
}
