import { create } from "zustand";
import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import type { CarbonStore } from "@/domain/interfaces/CarbonStore.ts";
import { getCarbonSummary } from "@/api/carbonService.ts";

export const useCarbonStore = create<CarbonStore>((set, get) => ({
    categories: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchCarbonSummary: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const data: CategoryData[] = await getCarbonSummary(userId, includeSimulation);
            set({ categories: data, loading: false, lastParams: currentParams });
        } catch (err: unknown) {
            set({
                error: err instanceof Error ? err.message : JSON.stringify(err),
                loading: false,
            });
        }
    },

    reset: () => set({ categories: [], loading: false, error: null }),
}));
