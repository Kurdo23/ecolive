import type { AnswerSummary } from "@/domain/interfaces/AnswerSummary";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère le résumé des réponses d'un utilisateur pour tous les questionnaires.
 *
 * Cette fonction appelle la fonction Supabase `getQuestionarySummary` via fetch
 * en lui passant l'ID de l'utilisateur et le token d'authentification.
 * Elle renvoie un tableau contenant les résumés des réponses de l'utilisateur.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir le résumé.
 * @returns Un tableau d'objets `AnswerSummary` représentant les réponses de l'utilisateur.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const summaries = await getQuestionarySummary("user_123");
 * console.log(summaries);
 * ```
 */
export async function getQuestionarySummary(userId: string): Promise<AnswerSummary[]> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getQuestionarySummary`, {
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
    return data as AnswerSummary[];
}