import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le classement des entreprises avec pagination.
 *
 * @param offset - Position de départ (par défaut 0)
 * @param limit - Nombre d'entreprises à récupérer (par défaut 20)
 * @returns Un objet contenant les entreprises et un indicateur hasMore
 *
 * @example
 * ```ts
 * const { companies, hasMore } = await getCompanyRanking(0, 20);
 * console.log(companies, hasMore);
 * ```
 */
export async function getCompanyRanking(
    offset: number = 0,
    limit: number = 20
): Promise<{ companies: CompanyRank[]; hasMore: boolean }> {
    const { data, error } = await supabase.functions.invoke<{ companies: CompanyRank[]; hasMore: boolean }>("getCompanyRanking", {
        body: { offset, limit }
    });

    if (error) {
        throw new Error(error.message);
    }

    return data || { companies: [], hasMore: false };
}