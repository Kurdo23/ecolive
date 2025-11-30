import { create } from "zustand";
import type { ComparisonData } from "@/domain/interfaces/ComparisonData.ts";
import type { ComparisonState } from "@/domain/interfaces/ComparisonState.ts";
import { getComparisonData } from "@/api/comparisonService.ts";

export const useComparisonStore = create<ComparisonState>((set) => ({
    data: [],
    loading: false,
    error: null,

    fetchComparisonData: async (userId: string) => {
        set({ loading: true, error: null, data: [] });

        try {
            const results: ComparisonData[] = await getComparisonData(userId);
            set({ data: results, loading: false });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : JSON.stringify(err);
            console.error("❌ Erreur lors du chargement des comparaisons :", message);
            set({ error: message, loading: false });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));
