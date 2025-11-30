
import { create } from "zustand";
import type { CategoryData } from "@/domain/Interfaces/CategoryData.ts";

interface CategoryState {
    data: CategoryData[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchCategoryData: (userId: string, includeSimulation?: boolean) => Promise<void>;
    reset: () => void;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
    data: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchCategoryData: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return; // ✅ Évite les appels inutiles
        }

        set({ loading: true, error: null });

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getSummary`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({ userId, includeSimulation }), // ✅ Ajout du booléen
            });

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const results: CategoryData[] = await response.json();
            set({ data: results, loading: false, lastParams: currentParams });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des catégories :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
            });
        }
    },

    reset: () => set({ data: [], loading: false, error: null }),
}));
