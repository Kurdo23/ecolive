import { create } from "zustand";
import type { ComparisonData } from "@/domain/interfaces/ComparisonData.ts";
import type { ComparisonState } from "@/domain/interfaces/ComparisonState.ts";
import { getComparisonData } from "@/api/comparisonService.ts";

/**
 * Zustand store pour gérer les données de comparaison d'un utilisateur.
 *
 * Ce store gère :
 * - Les données de comparaison (`data`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 */
export const useComparisonStore = create<ComparisonState>((set) => ({
    /** Données de comparaison pour l'utilisateur */
    data: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,

    /**
     * Récupère les données de comparaison pour un utilisateur depuis le service `comparisonService`.
     *
     * @param userId - L'identifiant unique de l'utilisateur dont on veut obtenir les données de comparaison.
     *
     * @example
     * ```ts
     * const comparisonStore = useComparisonStore.getState();
     * await comparisonStore.fetchComparisonData("user_123");
     * console.log(comparisonStore.data);
     * ```
     */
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

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ data: [], loading: false, error: null }),
}));
