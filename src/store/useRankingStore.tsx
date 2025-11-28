
import { create } from "zustand";

interface UserRank {
    id: string;
    username: string;
    xp: number;
    monthly_avg: number | null;
    previous_month_avg: number | null;
    effort: number | null;
}

interface RankingState {
    users: UserRank[];
    loading: boolean;
    error: string | null;
    hasFetched: boolean;
    fetchUserRanks: () => Promise<void>;
}

export const useRankingStore = create<RankingState>((set, get) => ({
    users: [],
    loading: false,
    error: null,
    hasFetched: false,

    fetchUserRanks: async () => {
        if (get().hasFetched) return; // ✅ Empêche les appels multiples
        set({ loading: true, error: null });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getRanking`,
                {
                    method: "POST", // Même si pas de body, POST est recommandé pour Edge Functions
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const data: UserRank[] = await response.json();
            set({ users: data, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
