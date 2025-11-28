
import { create } from "zustand";
import type { CategoryData } from "@/domain/Interfaces/CategoryData.ts";

interface CategoryState {
    data: CategoryData[];
    loading: boolean;
    error: string | null;
    fetchCategoryData: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useCategoryStore = create<CategoryState>((set) => ({
    data: [],
    loading: false,
    error: null,
    fetchCategoryData: async (userId: string) => {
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

            const results: CategoryData[] = await response.json();
            set({ data: results, loading: false });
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
