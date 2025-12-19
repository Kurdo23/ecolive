import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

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
 * Cette fonction appelle la fonction Supabase `getLastQuestionaryId` via fetch
 * en lui passant l'ID de l'utilisateur et le token d'authentification.
 * Elle renvoie l'ID du dernier questionnaire soumis.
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

    if (!data.idQuestionary && data.idQuestionary !== null) {
        throw new Error("Aucun questionnaire trouvé pour cet utilisateur");
    }

    return data as LastQuestionaryResponse;
}