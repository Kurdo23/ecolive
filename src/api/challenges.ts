import type { Challenge } from "@/domain/interfaces/Challenge";
import type { ChallengeWithStats } from "@/domain/interfaces/ChallengeWithStats";
import type { ChallengeLeaderboardEntry } from "@/domain/interfaces/ChallengeLeaderboardEntry";
import type { CreateChallengePayload } from "@/domain/types/CreateChallengePayload";
import type { UpdateChallengePayload } from "@/domain/types/UpdateChallengePayload";
import type { ApiErrorResponse } from "@/errors/ApiErrorResponse";
import AuthSessionManager from "@/api/AuthSessionManager";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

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
        // Handle 204 No Content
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
 * GET /challenge/groups/:idGroup/challenges
 * Récupère tous les défis d'un groupe avec statistiques
 */
export async function fetchChallenges(idGroup: number): Promise<ChallengeWithStats[]> {
    return apiFetch<ChallengeWithStats[]>(`/challenge/groups/${idGroup}/challenges`);
}

/**
 * GET /challenge/challenges/:idChallenge
 * Récupère les détails d'un défi avec statistiques
 */
export async function fetchChallengeById(idChallenge: number): Promise<ChallengeWithStats> {
    return apiFetch<ChallengeWithStats>(`/challenge/challenges/${idChallenge}`);
}

/**
 * POST /challenge/groups/:idGroup/challenges
 * Crée un nouveau défi (modérateur seulement)
 */
export async function createChallenge(payload: CreateChallengePayload): Promise<Challenge> {
    const userId = await AuthSessionManager.getUserIdAsync();

    return apiFetch<Challenge>(`/challenge/groups/${payload.idGroup}/challenges`, {
        method: "POST",
        body: JSON.stringify({
            ...payload,
            moderatorId: userId,
        }),
    });
}

/**
 * PUT /challenge/challenges/:idChallenge
 * Modifie un défi existant (modérateur seulement)
 */
export async function updateChallenge(
    idChallenge: number,
    payload: UpdateChallengePayload
): Promise<Challenge> {
    const userId = await AuthSessionManager.getUserIdAsync();

    return apiFetch<Challenge>(`/challenge/challenges/${idChallenge}`, {
        method: "PUT",
        body: JSON.stringify({
            ...payload,
            moderatorId: userId,
        }),
    });
}

/**
 * DELETE /challenge/challenges/:idChallenge
 * Supprime un défi (soft delete - modérateur seulement)
 */
export async function deleteChallenge(idChallenge: number): Promise<void> {
    const userId = await AuthSessionManager.getUserIdAsync();

    await apiFetch<void>(`/challenge/challenges/${idChallenge}`, {
        method: "DELETE",
        body: JSON.stringify({ moderatorId: userId }),
    });
}

/**
 * POST /challenge/challenges/:idChallenge/validate
 * Valide un défi pour l'utilisateur courant
 */
export async function validateChallenge(
    idChallenge: number,
    note?: string
): Promise<void> {
    const userId = await AuthSessionManager.getUserIdAsync();

    await apiFetch<void>(`/challenge/challenges/${idChallenge}/validate`, {
        method: "POST",
        body: JSON.stringify({
            userId,
            note: note || undefined,
        }),
    });
}

/**
 * GET /challenge/groups/:idGroup/challenges/leaderboard
 * Récupère le classement des membres par défis validés
 */
export async function fetchLeaderboard(idGroup: number): Promise<ChallengeLeaderboardEntry[]> {
    return apiFetch<ChallengeLeaderboardEntry[]>(`/challenge/groups/${idGroup}/challenges/leaderboard`);
}
