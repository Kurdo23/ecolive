import type { ComparisonData } from "@/domain/interfaces/ComparisonData.ts";

const API_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Récupère les données de comparaison pour un utilisateur
 */
export async function getComparisonData(userId: string): Promise<ComparisonData[]> {
    const response = await fetch(`${API_URL}/getComparison`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const results: ComparisonData[] = await response.json();

    if (!results || results.length === 0) {
        return [
            { name: "Déplacement", actuel: 0, precedent: 0 },
            { name: "Alimentation", actuel: 0, precedent: 0 },
            { name: "Logement", actuel: 0, precedent: 0 },
            { name: "Achats", actuel: 0, precedent: 0 },
            { name: "Dépense publiques", actuel: 0, precedent: 0 },
        ];
    }

    return results;
}
