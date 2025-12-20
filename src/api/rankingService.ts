import type { UserRank } from "@/domain/interfaces/UserRank.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le classement des utilisateurs depuis Supabase avec pagination et tri.
 *
 * @param offset - Position de départ (par défaut 0)
 * @param limit - Nombre d'utilisateurs à récupérer (par défaut 20)
 * @param sortBy - Critère de tri: "co2" ou "effort" (par défaut "co2")
 * @param userId - ID de l'utilisateur actuel pour obtenir son contexte (optionnel)
 * @returns Un objet contenant les utilisateurs, le contexte utilisateur si applicable, et un indicateur hasMore
 *
 * @example
 * ```ts
 * const { users, contextUsers, hasMore } = await getUserRanks(0, 20, "co2", "user-id");
 * console.log(users, contextUsers, hasMore);
 * ```
 */
export async function getUserRanks(
    offset: number = 0,
    limit: number = 20,
    sortBy: "co2" | "effort" = "co2",
    userId?: string | null
): Promise<{ users: UserRank[]; contextUsers?: UserRank[]; currentUserRank?: number; hasMore: boolean }> {
    console.log('🔍 Calling getRanking with:', { offset, limit, sortBy, userId });

    const { data, error } = await supabase.functions.invoke<{
        users: UserRank[];
        contextUsers?: UserRank[];
        currentUserRank?: number;
        hasMore: boolean;
    }>("getRanking", {
        body: { offset, limit, sortBy, userId }
    });

        console.log('✅ getRanking response:', { data, error });

        if (error) {
            console.error('❌ Error from getRanking:', error);
            throw new Error(`Erreur lors de la récupération du classement: ${error.message}`);
        }

        if (!data) {
            console.warn('⚠️ No data returned from getRanking');
            return { users: [], hasMore: false };
        }

        return data;
    } catch (err) {
        console.error('❌ Exception in getUserRanks:', err);
        throw new Error(
            err instanceof Error
                ? err.message
                : 'Erreur inconnue lors de la récupération du classement'
        );
    }
}