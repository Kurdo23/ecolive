import { create } from "zustand";
import type { RankingState } from "@/domain/interfaces/RankingState.ts";
import { fetchUserRanksFromSupabase } from "@/api/rankingService.ts";

export const useRankingStore = create<RankingState>((set, get) => ({
    users: [],
    loading: false,
    error: null,
    hasFetched: false,

    fetchUserRanks: async () => {
        if (get().hasFetched) return;

        set({ loading: true, error: null });

        try {
            const data = await fetchUserRanksFromSupabase();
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
