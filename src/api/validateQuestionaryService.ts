import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Valide un questionnaire pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `validateQuestionary` via fetch
 * en fournissant l'identifiant du questionnaire. Elle ne renvoie rien si la validation
 * est réussie.
 *
 * @param questionaryId - L'identifiant du questionnaire à valider.
 *
 * @throws {Error} Si l'appel à Supabase échoue ou si le serveur renvoie une erreur dans la réponse.
 *
 * @example
 * ```ts
 * await validateQuestionary(123);
 * console.log("Questionnaire validé avec succès");
 * ```
 */
export async function validateQuestionary(questionaryId: number): Promise<void> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/validateQuestionary`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ questionaryId }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data?.error) {
        throw new Error(data.error);
    }
}