import AuthSessionManager from "@/api/AuthSessionManager.ts";

const API_BASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL ?? "";

/**
 * Interface pour la requête d'analyse de contenu
 */
export interface AnalyzeContentRequest {
    userId: string;
    name: string;
    lastname?: string;
    username?: string;
}

/**
 * Déclenche l'analyse du contenu utilisateur via l'API Perspective
 * Cette fonction est "fire-and-forget" : elle ne gère pas les erreurs
 * et n'attend pas la réponse. Elle est utilisée pour l'analyse automatique
 * lors de l'inscription ou modification de profil.
 *
 * @param data - Données utilisateur à analyser
 */
export async function analyzeUserContent(data: AnalyzeContentRequest): Promise<void> {
    console.log('[analyzeUserContent] Appel API pour userId:', data.userId, 'Timestamp:', new Date().toISOString());

    try {
        const token = await AuthSessionManager.getAccessTokenAsync();

        const url = `${API_BASE_URL}/analyze-user-content`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        console.log('[analyzeUserContent] Réponse API:', response.status, result);

        // Fire-and-forget : on ne gère pas la réponse
        // Les erreurs sont loggées côté serveur
    } catch (error) {
        console.error('[analyzeUserContent] Erreur:', error);
        // Ignorer silencieusement les erreurs pour ne pas bloquer le flux utilisateur
    }
}
