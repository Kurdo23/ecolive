import type { ComparisonData } from "@/domain/interfaces/ComparisonData.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère les données de comparaison pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getComparison` via fetch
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
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getComparison`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();

    if (!data || data.length === 0) {
        return [
            { name: "Déplacement", actuel: 0, precedent: 0 },
            { name: "Alimentation", actuel: 0, precedent: 0 },
            { name: "Logement", actuel: 0, precedent: 0 },
            { name: "Achats", actuel: 0, precedent: 0 },
            { name: "Dépense publiques", actuel: 0, precedent: 0 },
        ];
    }

    return data as ComparisonData[];
}