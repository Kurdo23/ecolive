import type { UserRank } from "@/domain/interfaces/UserRank.ts";
import { supabase } from "@/api/supabaseClient.ts";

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

    const { data, error } = await supabase.functions.invoke<{ users: UserRank[]; hasMore: boolean }>("getRanking", {
        body: { offset, limit, sortBy }
    });

    console.log('🔍 getRanking response:', { data, error });

    if (error) {
        throw new Error(error.message);
    }

    return data || { users: [], hasMore: false };
}