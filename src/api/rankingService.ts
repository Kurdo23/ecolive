import type { UserRank } from "@/domain/interfaces/UserRank.ts";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_FUNCTIONS_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function fetchUserRanksFromSupabase(): Promise<UserRank[]> {
    const response = await fetch(`${SUPABASE_URL}/getRanking`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_KEY}`,
        },
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
    }

    const data: UserRank[] = await response.json();
    return data;
}
