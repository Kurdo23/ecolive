import { create } from "zustand";
import { RankingService } from "@/domain/RankingService";
import type { UserRank } from "@/domain/Interfaces/UserRank.ts";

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
        // ⚡ Empêche de recharger inutilement si déjà fetché
        if (get().hasFetched) return;

        set({ loading: true, error: null });
        try {
            const data = await RankingService.getUserRanks();
            set({ users: data, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
