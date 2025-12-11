import { create } from "zustand";
import type { CategoryData } from "@/domain/interfaces/CategoryData.ts";
import type { CarbonStore } from "@/domain/interfaces/CarbonStore.ts";
import { getCarbonSummary } from "@/api/carbonService.ts";

/**
 * Zustand store pour gérer le résumé carbone d'un utilisateur.
 *
 * Ce store gère :
 * - Les données par catégorie (`categories`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - Les derniers paramètres utilisés pour éviter des requêtes redondantes (`lastParams`)
 */
export const useCarbonStore = create<CarbonStore>((set, get) => ({
    /** Données du résumé carbone par catégorie */
    categories: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Derniers paramètres utilisés pour fetchCarbonSummary */
    lastParams: null,

    /**
     * Récupère le résumé carbone pour un utilisateur depuis le service `carbonService`.
     *
     * Si les mêmes paramètres ont déjà été utilisés, la requête est ignorée.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     * @param includeSimulation - Si `true`, inclut les données de simulation (par défaut `false`)
     *
     * @example
     * ```ts
     * const carbonStore = useCarbonStore.getState();
     * await carbonStore.fetchCarbonSummary("user_123", true);
     * console.log(carbonStore.categories);
     * ```
     */
    fetchCarbonSummary: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const data: CategoryData[] = await getCarbonSummary(userId, includeSimulation);
            set({ categories: data, loading: false, lastParams: currentParams });
        } catch (err: unknown) {
            set({
                error: err instanceof Error ? err.message : JSON.stringify(err),
                loading: false,
            });
        }
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ categories: [], loading: false, error: null, lastParams: null }),
}));