import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère les données de catégorie pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getSummary` via fetch
 * en fournissant l'identifiant de l'utilisateur et une option pour inclure
 * ou non les données de simulation. Elle renvoie un tableau contenant
 * les informations de chaque catégorie.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir les données de catégorie.
 * @param includeSimulation - Si `true`, inclut les données issues des simulations. Par défaut `false`.
 * @returns Un tableau d'objets `CategoryData` représentant les données par catégorie.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const categories = await getCategoryData("user_123");
 * console.log(categories);
 *
 * const categoriesWithSimulation = await getCategoryData("user_123", true);
 * console.log(categoriesWithSimulation);
 * ```
 */
export async function getCategoryData(
    userId: string,
    includeSimulation: boolean = false
): Promise<CategoryData[]> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getSummary`, {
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
    return data as CategoryData[];
}