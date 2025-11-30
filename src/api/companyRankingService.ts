import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le classement des entreprises.
 *
 * Cette fonction appelle la fonction Supabase `getCompanyRanking` via RPC
 * et renvoie un tableau contenant le classement des entreprises.
 *
 * @returns Un tableau d'objets `CompanyRank` représentant les entreprises et leur position dans le classement.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const ranking = await getCompanyRanking();
 * console.log(ranking);
 * ```
 */
export async function getCompanyRanking(): Promise<CompanyRank[]> {
    const { data, error } = await supabase.functions.invoke<CompanyRank[]>("getCompanyRanking");

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
