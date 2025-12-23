import type { UserReport } from "@/domain/interfaces/UserReport.ts";
import type { ApiErrorResponse } from "@/errors/ApiErrorResponse.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Helper fonction pour les appels API avec authentification
 */
async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const res = await fetch(`${API_BASE_URL}${path}`, {
        method: "GET",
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
        // 204 No Content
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
 * Récupère la liste des signalements utilisateur
 * @param status - Filtrer par status (pending, reviewed, dismissed) ou "all"
 * @param limit - Nombre maximum de résultats (défaut: 50)
 * @param offset - Décalage pour la pagination (défaut: 0)
 */
export async function fetchUserReports(
    status?: 'pending' | 'reviewed' | 'dismissed' | 'all',
    limit = 50,
    offset = 0
): Promise<UserReport[]> {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.append('status', status);
    params.append('limit', limit.toString());
    params.append('offset', offset.toString());

    return await apiFetch<UserReport[]>(`/user-reports?${params}`);
}

/**
 * Force la modification du profil d'un utilisateur signalé
 * @param reportId - ID du signalement
 * @param reason - Raison de la demande de modification
 */
export async function requireProfileEdit(
    reportId: string,
    reason: string
): Promise<void> {
    await apiFetch(`/user-reports/${reportId}/require-profile-edit`, {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
    });
}

/**
 * Ignore un signalement (marque comme non pertinent)
 * @param reportId - ID du signalement
 * @param adminNotes - Notes administrateur optionnelles
 */
export async function dismissReport(
    reportId: string,
    adminNotes?: string
): Promise<void> {
    await apiFetch(`/user-reports/${reportId}/dismiss`, {
        method: 'PATCH',
        body: JSON.stringify({ adminNotes }),
    });
}
