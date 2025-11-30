import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère les données de catégorie pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getSummary` via RPC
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
    const { data, error } = await supabase.functions.invoke<CategoryData[]>("getSummary", {
        body: { userId, includeSimulation },
    });

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
