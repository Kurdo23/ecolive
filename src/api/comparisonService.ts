import type { ComparisonData } from "@/domain/interfaces/ComparisonData.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère les données de comparaison pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getComparison` via RPC
 * en fournissant l'identifiant de l'utilisateur. Elle renvoie un tableau
 * contenant les données actuelles et précédentes pour différentes catégories.
 *
 * Si le serveur ne renvoie aucun résultat, elle renvoie un tableau par défaut
 * avec toutes les catégories à zéro.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir les données de comparaison.
 * @returns Un tableau d'objets `ComparisonData` représentant les valeurs actuelles et précédentes pour chaque catégorie.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const comparison = await getComparisonData("user_123");
 * console.log(comparison);
 * ```
 */
export async function getComparisonData(userId: string): Promise<ComparisonData[]> {
    const { data, error } = await supabase.functions.invoke<ComparisonData[]>("getComparison", {
        body: { userId },
    });

    if (error) {
        throw new Error(error.message);
    }

    if (!data || data.length === 0) {
        return [
            { name: "Déplacement", actuel: 0, precedent: 0 },
            { name: "Alimentation", actuel: 0, precedent: 0 },
            { name: "Logement", actuel: 0, precedent: 0 },
            { name: "Achats", actuel: 0, precedent: 0 },
            { name: "Dépense publiques", actuel: 0, precedent: 0 },
        ];
    }

    return data;
}
