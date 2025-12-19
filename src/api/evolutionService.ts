import type { EvolutionPoint } from "@/domain/interfaces/EvolutionPoint.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère les données d'évolution pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getEvolution` via fetch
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
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getEvolution`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, includeSimulation }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    return data as EvolutionPoint[];
}