
import { create } from "zustand";
import type { CategoryData } from "@/domain/Interfaces/CategoryData.ts";

interface CarbonStore {
    categories: CategoryData[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchCarbonSummary: (userId: string, includeSimulation?: boolean) => Promise<void>;
    reset: () => void;
}

export const useCarbonStore = create<CarbonStore>((set, get) => ({
    categories: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchCarbonSummary: async (userId: string, includeSimulation: boolean = false) => {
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

            const data: CategoryData[] = await response.json();
            set({ categories: data, loading: false, lastParams: currentParams });
        } catch (err) {
            set({
                error: err instanceof Error ? err.message : JSON.stringify(err),
                loading: false,
            });
        }
    },

    reset: () => set({ categories: [], loading: false, error: null }),
}));
