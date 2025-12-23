/**
 * Interface représentant un signalement utilisateur
 * Utilisé pour les signalements de contenu inapproprié (nom, prénom, pseudo)
 */
export interface UserReport {
    id: string;
    user_id: string;

    // Contenu analysé
    analyzed_content: string;
    name: string;
    lastname?: string;
    username?: string;

    // Scores Perspective API
    toxicity_score: number;
    severe_toxicity_score?: number;
    identity_attack_score?: number;
    insult_score?: number;
    profanity_score?: number;
    threat_score?: number;

    // État du signalement
    status: 'pending' | 'reviewed' | 'dismissed';
    created_at: string;
    reviewed_at?: string;
    reviewed_by?: string;
    admin_notes?: string;

    // Informations utilisateur (jointure)
    user?: {
        idUser: string;
        name: string;
        lastname?: string;
        username?: string;
        email: string;
        avatar?: string;
    };
}
