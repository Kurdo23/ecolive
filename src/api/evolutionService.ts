import type { EvolutionPoint } from "@/domain/interfaces/EvolutionPoint.ts";

const API_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Récupère les données d'évolution pour un utilisateur
 */
export async function getEvolutionData(
    userId: string,
    includeSimulation: boolean = false
): Promise<EvolutionPoint[]> {
    const response = await fetch(`${API_URL}/getEvolution`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({ userId, includeSimulation }),
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const results: EvolutionPoint[] = await response.json();
    return results;
}
