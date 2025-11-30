import { create } from "zustand";
import type { RankingState } from "@/domain/interfaces/RankingState.ts";
import { getUserRanks } from "@/api/rankingService.ts";

/**
 * Zustand store pour gérer le classement des utilisateurs.
 *
 * Ce store gère :
 * - La liste des utilisateurs avec leur rang (`users`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - Le flag `hasFetched` pour éviter des requêtes redondantes
 */
export const useRankingStore = create<RankingState>((set, get) => ({
    /** Liste des utilisateurs avec leur rang */
    users: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Indique si les données ont déjà été récupérées */
    hasFetched: false,

    /**
     * Récupère le classement des utilisateurs depuis le service `rankingService`.
     * Si les données ont déjà été chargées (`hasFetched === true`), la requête est ignorée.
     *
     * @example
     * ```ts
     * const rankingStore = useRankingStore.getState();
     * await rankingStore.fetchUserRanks();
     * console.log(rankingStore.users);
     * ```
     */
    fetchUserRanks: async () => {
        if (get().hasFetched) return;

        set({ loading: true, error: null });

        try {
            const data = await getUserRanks();
            set({ users: data, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
