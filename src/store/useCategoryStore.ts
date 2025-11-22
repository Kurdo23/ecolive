// src/state/useCategoryStore.ts
import { create } from "zustand";
import { CategoryService } from "@/domain/CategoryService";
import type { CategoryData } from "@/domain/CategoryData";

interface CategoryState {
    data: CategoryData[];
    loading: boolean;
    error: string | null;
    initialized: boolean;
    fetchCategoryData: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useCategoryStore = create<CategoryState>((set) => ({
    data: [],
    loading: false,
    error: null,
    initialized: false,

    fetchCategoryData: async (userId: string) => {
        set({ loading: true, error: null });

        try {
            const results = await CategoryService.getCategoryData(userId);
            set({
                data: results,
                loading: false,
                initialized: true,
            });
        } catch (err: any) {
            console.error("❌ Erreur lors du chargement des catégories :", err);
            set({
                error: err?.message ?? "Erreur inconnue",
                loading: false,
                initialized: true,
            });
        }
    },

    reset: () =>
        set({
            data: [],
            loading: false,
            error: null,
            initialized: false,
        }),
}));
