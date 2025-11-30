import { create } from "zustand";
import type { EvolutionPoint } from "@/domain/interfaces/EvolutionPoint.ts";
import type { EvolutionState } from "@/domain/interfaces/EvolutionState.ts";
import { getEvolutionData } from "@/api/evolutionService.ts";

/**
 * Zustand store pour gérer les données d'évolution d'un utilisateur.
 *
 * Ce store gère :
 * - Les points d'évolution (`data`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - Les derniers paramètres utilisés pour éviter des requêtes redondantes (`lastParams`)
 */
export const useEvolutionStore = create<EvolutionState>((set, get) => ({
    /** Données d'évolution de l'utilisateur */
    data: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Derniers paramètres utilisés pour fetchEvolutionData */
    lastParams: null,

    /**
     * Récupère les données d'évolution pour un utilisateur depuis le service `evolutionService`.
     *
     * Si les mêmes paramètres ont déjà été utilisés, la requête est ignorée.
     *
     * @param userId - L'identifiant unique de l'utilisateur
     * @param includeSimulation - Si `true`, inclut les données de simulation (par défaut `false`)
     *
     * @example
     * ```ts
     * const evolutionStore = useEvolutionStore.getState();
     * await evolutionStore.fetchEvolutionData("user_123", true);
     * console.log(evolutionStore.data);
     * ```
     */
    fetchEvolutionData: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const results: EvolutionPoint[] = await getEvolutionData(userId, includeSimulation);
            set({ data: results, lastParams: currentParams });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({ data: [], loading: false, error: null, lastParams: null }),
}));
