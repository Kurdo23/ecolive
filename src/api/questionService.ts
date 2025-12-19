import type { AnswerToQuestion } from "@/domain/interfaces/AnswerToQuestion.ts";
import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Récupère la liste des questions et des catégories depuis Supabase.
 *
 * Cette fonction appelle la fonction Supabase `getQuestions` via fetch
 * et renvoie toutes les questions ainsi que leurs catégories associées.
 *
 * @returns Un objet `AnswerToQuestion` contenant :
 * - `questions` : un tableau d'objets `Question`
 * - `categories` : un tableau d'objets `Category`
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const { questions, categories } = await getQuestions();
 * console.log(questions);
 * console.log(categories);
 * ```
 */
export async function getQuestions(): Promise<AnswerToQuestion> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getQuestions`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        throw new Error(errorData.error || `Erreur HTTP ${response.status}`);
    }

    const data = await response.json();
    return data as AnswerToQuestion;
}

/**
 * Récupère les dernières réponses validées d'un utilisateur.
 *
 * @param userId - L'ID de l'utilisateur
 * @returns Un objet avec les réponses au format { [idQuestion]: { value, isMultipleChoice } }
 *
 * @example
 * ```ts
 * const answers = await getLastAnswers("user-uuid");
 * console.log(answers);
 * ```
 */
export async function getLastAnswers(userId: string): Promise<Record<number, { value: string | number; isMultipleChoice: boolean }>> {
    const token = await AuthSessionManager.getAccessTokenAsync();

    const response = await fetch(`${API_BASE_URL}/getLastAnswers`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Erreur inconnue" }));
        console.error("Erreur lors de la récupération des dernières réponses:", errorData);
        return {};
    }

    const data = await response.json();
    return data?.answers || {};
}