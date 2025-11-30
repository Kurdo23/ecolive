import { create } from "zustand";
import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import type { CategoryState } from "@/domain/interfaces/CategoryState.ts";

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
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getSummary`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({ userId, includeSimulation }),
            });

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const results: CategoryData[] = await response.json();
            set({ data: results, loading: false, lastParams: currentParams });
        } catch (err) {
            const errorMessage =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Erreur inconnue";
            set({
                error: errorMessage,
                loading: false,
            });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));
