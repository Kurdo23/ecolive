import type { Challenge } from './Challenge';

export interface ChallengeWithStats extends Challenge {
    // Statistiques globales
    totalParticipants: number;
    totalValidated: number;
    validationRate: number; // Pourcentage (0-100)

    // Statut du défi
    status: 'upcoming' | 'active' | 'completed' | 'archived';
    daysRemaining: number | null;

    // Participation de l'utilisateur courant
    userParticipation: {
        isParticipating: boolean;
        isValidated: boolean;
        completedDate: string | null; // ISO 8601
    } | null;

    // Permissions de l'utilisateur
    userIsModerator: boolean;

    // Top validateurs récents
    recentValidators: Array<{
        idUser: string;
        name: string | null;
        lastname: string | null;
        username: string | null;
        completedDate: string; // ISO 8601
    }>;
}
