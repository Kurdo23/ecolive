// src/domain/UserRank.ts
export interface UserRank {
    id: number;                 // id de l'utilisateur
    username: string;           // username au lieu de name
    xp: number;                 // XP pour le badge
    monthly_avg: number | null; // empreinte carbone du dernier questionnaire
    previous_month_avg: number | null; // empreinte carbone de l'avant-dernier questionnaire
    effort: number | null;      // effort fourni entre les deux derniers questionnaires
}
