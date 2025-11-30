import type { ValidateQuestionaryResponse } from "@/domain/interfaces/ValidateQuestionaryResponse.ts";
import { supabase } from "@/api/supabaseClient.ts";

/**
 * Valide un questionnaire pour un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `validateQuestionary` via RPC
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
    const { data, error } = await supabase.functions.invoke<ValidateQuestionaryResponse>("validateQuestionary", {
        body: { questionaryId },
    });

    if (error) {
        throw new Error(error.message);
    }

    if (data?.error) {
        throw new Error(data.error);
    }
}
