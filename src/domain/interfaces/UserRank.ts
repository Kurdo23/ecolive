export interface UserRank {
    id: string;
    username: string;
    xp: number;
    monthly_avg: number | null;
    previous_month_avg: number | null;
    effort: number | null;
    rank?: number; // Rang réel de l'utilisateur dans le classement global
}