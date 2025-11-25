import { create } from "zustand";
import { CategoryService } from "@/domain/CategoryService.tsx";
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

    fetchCategoryData: async (userId: number) => {
        set({ loading: true, error: null });
        try {
            const results = await CategoryService.getCategoryData(userId);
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
