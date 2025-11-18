import { create } from "zustand";
import { CarbonService } from "@/domain/CarbonService";
import type { CategoryData } from "@/domain/Interfaces/CategoryData.ts";

interface CarbonStore {
    categories: CategoryData[];
    loading: boolean;
    error: string | null;
    fetchCarbonSummary: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useCarbonStore = create<CarbonStore>((set) => ({
    categories: [],
    loading: false,
    error: null,

    fetchCarbonSummary: async (userId: number) => {
        set({ loading: true, error: null });
        try {
            const data = await CarbonService.getCarbonSummary(userId);
            set({ categories: data, loading: false });
        } catch (err) {
            set({
                error: err instanceof Error ? err.message : JSON.stringify(err),
                loading: false,
            });
        }
    },

    reset: () => set({ categories: [], loading: false, error: null }),
}));
