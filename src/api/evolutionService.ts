import type { EvolutionPoint } from "@/domain/interfaces/EvolutionPoint.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère les données d'évolution pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getEvolution` via RPC
 * en fournissant l'identifiant de l'utilisateur et une option pour inclure
 * ou non les données de simulation. Elle renvoie un tableau de points
 * d'évolution représentant les changements au fil du temps.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir les données d'évolution.
 * @param includeSimulation - Si `true`, inclut les données issues de simulations dans le résultat. Par défaut `false`.
 * @returns Un tableau d'objets `EvolutionPoint` représentant les valeurs d'évolution de l'utilisateur.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const evolution = await getEvolutionData("user_123");
 * console.log(evolution);
 *
 * const evolutionWithSim = await getEvolutionData("user_123", true);
 * console.log(evolutionWithSim);
 * ```
 */
export async function getEvolutionData(
    userId: string,
    includeSimulation: boolean = false
): Promise<EvolutionPoint[]> {
    const { data, error } = await supabase.functions.invoke<EvolutionPoint[]>("getEvolution", {
        body: { userId, includeSimulation },
    });

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
