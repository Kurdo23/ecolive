import type { AnswerSummary } from "@/domain/interfaces/AnswerSummary";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Récupère le résumé des réponses d'un utilisateur pour tous les questionnaires.
 *
 * Cette fonction appelle la fonction Supabase `getQuestionarySummary` via RPC
 * en lui passant l'ID de l'utilisateur. Elle renvoie un tableau contenant les résumés
 * des réponses de l'utilisateur.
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
    const { data, error } = await supabase.functions.invoke<AnswerSummary[]>("getQuestionarySummary", {
        body: { userId },
    });

    if (error) {
        throw new Error(error.message);
    }

    return data!;
}
