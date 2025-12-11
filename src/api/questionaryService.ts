import type { QuestionaryAnswers } from "@/domain/interfaces/QuestionaryAnswers.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère l'identifiant du dernier questionnaire complété par un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getLastQuestionaryId` via RPC
 * en lui passant l'ID de l'utilisateur. Elle renvoie l'identifiant du dernier
 * questionnaire ou `null` si aucun n'existe.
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
    const { data, error } = await supabase.functions.invoke<{ idQuestionary: string | null }>("getLastQuestionaryId", {
        body: { userId },
    });

    if (error) {
        throw new Error(error.message);
    }

    return data?.idQuestionary ?? null;
}

/**
 * Soumet les réponses d'un utilisateur pour un questionnaire.
 *
 * Cette fonction appelle la fonction Supabase `submitQuestionary` via RPC
 * en fournissant l'ID de l'utilisateur, les réponses et un flag `isSimulation`.
 * Elle ne renvoie rien si l'envoi est réussi.
 *
 * @param userId - L'identifiant unique de l'utilisateur.
 * @param answers - Les réponses du questionnaire de type `QuestionaryAnswers`.
 *
 * @throws {Error} Si l'appel à Supabase échoue ou si la réponse contient une erreur.
 *
 * @example
 * ```ts
 * await submitQuestionary("user_123", { q1: "Réponse 1", q2: "Réponse 2" });
 * console.log("Questionnaire soumis avec succès");
 * ```
 */
export async function submitQuestionary(userId: string, answers: QuestionaryAnswers): Promise<void> {
    const { data, error } = await supabase.functions.invoke<{ error?: string }>("submitQuestionary", {
        body: { userId, answers, isSimulation: true },
    });

    if (error) {
        throw new Error(error.message);
    }

    if (data?.error) {
        throw new Error(data.error);
    }
}
