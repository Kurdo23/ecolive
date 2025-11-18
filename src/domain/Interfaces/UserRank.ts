export interface UserRank {
    id: string;                 // UUID (string)
    username: string;
    xp: number;
    monthly_avg: number | null;
    previous_month_avg: number | null;
    effort: number | null;
}