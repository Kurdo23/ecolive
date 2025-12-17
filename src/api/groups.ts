import type{ Group } from "@/domain/interfaces/Group.ts";
import type{ GroupWithRelations } from "@/domain/interfaces/GroupWithRelations.ts";
import type{ CreateGroupPayload } from "@/domain/types/CreateGroupPayload.ts";
import type{ JoinStatus } from "@/domain/types/JoinStatus.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";
import type {ApiErrorResponse} from "@/errors/ApiErrorResponse.ts";
import { supabase } from "@/api/supabaseClient.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = await AuthSessionManager.getAccessTokenAsync();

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
    const userId = await AuthSessionManager.getUserIdAsync();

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
    const userId = await AuthSessionManager.getUserIdAsync();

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
    const userId = await AuthSessionManager.getUserIdAsync();

    await apiFetch<unknown>(`/groups/${idGroup}/leave`, {
        method: "POST",
        body: JSON.stringify({ userId, newModeratorId }),
    });
}

/**
 * Upload group logo to Supabase Storage
 * @param groupId - Group identifier
 * @param file - Image file to upload
 * @returns Promise with file path (stored in DB) or null on error
 */
export async function uploadGroupLogo(
    groupId: string | number,
    file: File
): Promise<string | null> {
    try {
        // File path pattern: <groupId>/<filename>
        const filePath = `${groupId}/${file.name}`;

        // Upload to "groups" bucket with upsert
        const { error: uploadError } = await supabase.storage
            .from("groups")
            .upload(filePath, file, { upsert: true });

        if (uploadError) {
            console.error("Error uploading group logo:", uploadError.message);
            return null;
        }

        // Return the file path (not the URL) to store in database
        return filePath;
    } catch (error) {
        console.error("Unexpected error uploading group logo:", error);
        return null;
    }
}

/**
 * Get public URL for a group logo
 * @param logoPath - Path stored in database
 * @returns Promise with public URL or null
 */
export async function getGroupLogoUrl(logoPath: string): Promise<string | null> {
    try {
        const { data } = supabase.storage
            .from("groups")
            .getPublicUrl(logoPath);

        if (!data?.publicUrl) {
            console.error("Unable to retrieve group logo URL");
            return null;
        }

        return data.publicUrl;
    } catch (error) {
        console.error("Error getting group logo URL:", error);
        return null;
    }
}

/**
 * Update group logo path in database
 * PATCH /groups/:id/logo
 * @param idGroup - Group ID
 * @param logoPath - File path in storage
 */
export async function updateGroupLogo(
    idGroup: number,
    logoPath: string
): Promise<void> {
    await apiFetch<void>(`/groups/${idGroup}/logo`, {
        method: "PATCH",
        body: JSON.stringify({ logo: logoPath }),
    });
}
