import type { UserRank } from "@/domain/interfaces/UserRank.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le classement des utilisateurs depuis Supabase.
 *
 * Cette fonction appelle la fonction Supabase `getRanking` via RPC
 * et renvoie un tableau d'objets `UserRank` représentant le classement des utilisateurs.
 *
 * @returns Un tableau d'objets `UserRank` contenant le classement des utilisateurs.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const ranks = await fetchUserRanksFromSupabase();
 * console.log(ranks);
 * ```
 */
export async function getUserRanks(): Promise<UserRank[]> {
    const { data, error } = await supabase.functions.invoke<UserRank[]>("getRanking");

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
