
import { create } from "zustand";
import { ComparisonService, type ComparisonData } from "@/domain/ComparisonService";

interface ComparisonState {
    data: ComparisonData[];
    loading: boolean;
    error: string | null;
    fetchComparisonData: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useComparisonStore = create<ComparisonState>((set) => ({
    data: [],
    loading: false,
    error: null,

    fetchComparisonData: async (userId: string) => {
        set({ loading: true, error: null });
        try {
            const results = await ComparisonService.getComparisonData(userId);
            set({ data: results, loading: false });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des comparaisons :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));