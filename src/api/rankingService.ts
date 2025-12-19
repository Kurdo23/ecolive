import type { UserRank } from "@/domain/interfaces/UserRank.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère le classement des utilisateurs depuis Supabase avec pagination et tri.
 *
 * @param offset - Position de départ (par défaut 0)
 * @param limit - Nombre d'utilisateurs à récupérer (par défaut 20)
 * @param sortBy - Critère de tri: "co2" ou "effort" (par défaut "co2")
 * @returns Un objet contenant les utilisateurs et un indicateur hasMore
 *
 * @example
 * ```ts
 * const { users, hasMore } = await getUserRanks(0, 20, "co2");
 * console.log(users, hasMore);
 * ```
 */
export async function getUserRanks(
    offset: number = 0,
    limit: number = 20,
    sortBy: "co2" | "effort" = "co2"
): Promise<{ users: UserRank[]; hasMore: boolean }> {
    console.log('🔍 Calling getRanking with:', { offset, limit, sortBy });

    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getRanking`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ offset, limit, sortBy }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log('🔍 getRanking response:', { data });

    return data || { users: [], hasMore: false };
}