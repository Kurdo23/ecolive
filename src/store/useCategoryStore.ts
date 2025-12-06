import { create } from "zustand";
import type { CategoryState } from "@/domain/interfaces/CategoryState.ts";
import { getCategoryData } from "@/api/categoryService.ts";

/**
 * Zustand store pour gérer les données de catégories d'un utilisateur.
 *
 * Ce store gère :
 * - Les données par catégorie (`data`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - Les derniers paramètres utilisés pour éviter des requêtes redondantes (`lastParams`)
 */
export const useCategoryStore = create<CategoryState>((set, get) => ({
    /** Données des catégories */
    data: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Derniers paramètres utilisés pour fetchCategoryData */
    lastParams: null,

    /**
     * Récupère les données de catégorie pour un utilisateur depuis le service `categoryService`.
     *
     * Si les mêmes paramètres ont déjà été utilisés, la requête est ignorée.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     * @param includeSimulation - Si `true`, inclut les données de simulation (par défaut `false`)
     *
     * @example
     * ```ts
     * const categoryStore = useCategoryStore.getState();
     * await categoryStore.fetchCategoryData("user_123", true);
     * console.log(categoryStore.data);
     * ```
     */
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

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ data: [], loading: false, error: null, lastParams: null }),
}));