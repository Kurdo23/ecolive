
import { create } from "zustand";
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
    fetchCarbonSummary: async (userId: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getSummary`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId }),
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const data: CategoryData[] = await response.json();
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
