import { create } from "zustand";
import type { CategoryState } from "@/domain/interfaces/CategoryState.ts";
import { getCategoryData } from "@/api/categoryService.ts";

export const useCategoryStore = create<CategoryState>((set, get) => ({
    data: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchCategoryData: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const results = await getCategoryData(userId, includeSimulation);
            set({ data: results, loading: false, lastParams: currentParams });
        } catch (err: unknown) {
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Erreur inconnue";

            set({ error: errorMessage, loading: false });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));
