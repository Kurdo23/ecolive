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
    try {
        console.log('🔍 Déclenchement analyse contenu:', data);
        const token = await AuthSessionManager.getAccessTokenAsync();

        const url = `${API_BASE_URL}/analyze-user-content`;
        console.log('📡 URL appelée:', url);

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
        });

        const result = await response.json();
        console.log('✅ Réponse analyse:', result);

        // Fire-and-forget : on ne gère pas la réponse
        // Les erreurs sont loggées côté serveur
    } catch (error) {
        // Log pour debug - à retirer en production
        console.error('❌ Erreur analyse contenu:', error);
    }
}
