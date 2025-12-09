import { supabase } from "@/api/supabaseClient.ts";

/**
 * Interface pour la réponse de l'edge function
 */
export interface LastQuestionaryResponse {
    idQuestionary: number;
    dateSended?: string;
}

/**
 * Récupère l'ID du dernier questionnaire d'un utilisateur.
 *
 * Cette fonction appelle la fonction Supabase `getLastQuestionaryId` via Edge Function
 * en lui passant l'ID de l'utilisateur. Elle renvoie l'ID du dernier questionnaire soumis.
 *
 * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir le dernier questionnaire.
 * @returns Un objet contenant l'ID du questionnaire et optionnellement la date d'envoi.
 *
 * @throws {Error} Si l'appel à Supabase échoue.
 *
 * @example
 * ```ts
 * const result = await getLastQuestionaryId("user_123");
 * console.log(`Dernier questionnaire ID: ${result.idQuestionary}`);
 * ```
 */
export async function getLastQuestionaryId(userId: string): Promise<LastQuestionaryResponse> {
    const { data, error } = await supabase.functions.invoke<LastQuestionaryResponse>("getLastQuestionaryId", {
        body: { userId },
    });

    if (error) {
        throw new Error(error.message);
    }

    if (!data) {
        throw new Error("Aucun questionnaire trouvé pour cet utilisateur");
    }

    return data;
}