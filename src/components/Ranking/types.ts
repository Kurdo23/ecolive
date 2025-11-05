export interface UserRank {
    id: string;
    name?: string | null;
    email?: string | null;
    community_id?: string | null;
    monthly_avg?: number | null;
    previous_month_avg?: number | null;
}
