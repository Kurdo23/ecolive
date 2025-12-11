import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le résumé carbone pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getSummary` via RPC
 * en lui passant l'identifiant de l'utilisateur et une option pour inclure ou non
 * la simulation. Elle renvoie un tableau contenant les données par catégorie.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir le résumé carbone.
 * @param includeSimulation - Si `true`, inclut les données de simulation dans le résumé. Par défaut `false`.
 * @returns Un tableau d'objets `CategoryData` représentant le résumé carbone par catégorie.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const summary = await getCarbonSummary("user_123");
 * console.log(summary);
 *
 * const summaryWithSim = await getCarbonSummary("user_123", true);
 * console.log(summaryWithSim);
 * ```
 */
export async function getCarbonSummary(
    userId: string,
    includeSimulation: boolean = false
): Promise<CategoryData[]> {
    const { data, error } = await supabase.functions.invoke<CategoryData[]>("getSummary", {
        body: { userId, includeSimulation },
    });

    if (error) {
        throw new Error(error.message);
    }


    return data!;
}
