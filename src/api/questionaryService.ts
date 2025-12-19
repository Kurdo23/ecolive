import type { QuestionaryAnswers } from "@/domain/interfaces/QuestionaryAnswers.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère l'identifiant du dernier questionnaire complété par un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getLastQuestionaryId` via fetch
 * en lui passant l'ID de l'utilisateur et le token d'authentification.
 * Elle renvoie l'identifiant du dernier questionnaire ou `null` si aucun n'existe.
 *
 * @param userId - L'identifiant unique de l'utilisateur.
 * @returns L'identifiant du dernier questionnaire (`string`) ou `null` si aucun n'existe.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const lastId = await getLastQuestionaryId("user_123");
 * console.log(lastId); // "questionary_456" ou null
 * ```
 */
export async function getLastQuestionaryId(userId: string): Promise<string | null> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getLastQuestionaryId`, {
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
    return data?.idQuestionary ?? null;
}

/**
 * Soumet les réponses d'un utilisateur pour un questionnaire.
 *
 * Cette fonction appelle la fonction Supabase `submitQuestionary` via fetch
 * en fournissant l'ID de l'utilisateur, les réponses, un flag `isSimulation`
 * et le token d'authentification. Elle retourne l'ID du questionnaire créé si réussi.
 *
 * @param userId - L'identifiant unique de l'utilisateur.
 * @param answers - Les réponses du questionnaire de type `QuestionaryAnswers`.
 * @param isSimulation - Si `true`, marque le questionnaire comme simulation. Par défaut `true`.
 * @returns L'identifiant du questionnaire créé.
 *
 * @throws {Error} Si l'appel à Supabase échoue ou si la réponse contient une erreur.
 *
 * @example
 * ```ts
 * const questionaryId = await submitQuestionary("user_123", { q1: "Réponse 1", q2: "Réponse 2" });
 * console.log("Questionnaire soumis avec succès, ID:", questionaryId);
 * ```
 */
export async function submitQuestionary(
    userId: string,
    answers: QuestionaryAnswers,
    isSimulation: boolean = true
): Promise<number> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/submitQuestionary`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId, answers, isSimulation }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();

    if (data?.error) {
        throw new Error(data.error);
    }

    if (!data?.questionaryId) {
        throw new Error("Aucun identifiant de questionnaire retourné");
    }

    return data.questionaryId;
}