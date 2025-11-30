import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";

const API_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Récupère les données de catégorie pour un utilisateur
 */
export async function getCategoryData(userId: string, includeSimulation: boolean = false): Promise<CategoryData[]> {
    const response = await fetch(`${API_URL}/getSummary`, {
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

    const data: CategoryData[] = await response.json();
    return data;
}
