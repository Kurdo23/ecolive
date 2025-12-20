import { create } from "zustand";
import type { UserRank } from "@/domain/interfaces/UserRank.ts";
import { getUserRanks } from "@/api/rankingService.ts";

interface RankingState {
    users: UserRank[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    offset: number;
    sortBy: "co2" | "effort";
    userId: string | null;
    fetchMore: () => Promise<void>;
    reset: () => void;
    setSortBy: (sortBy: "co2" | "effort") => void;
    setUserId: (userId: string | null) => void;
}

const PAGE_SIZE = 20;

/**
 * Zustand store pour gérer le classement des utilisateurs avec scroll infini.
 *
 * Ce store gère :
 * - La liste des utilisateurs avec leur rang (`users`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - L'indicateur s'il reste des données (`hasMore`)
 * - L'offset actuel pour la pagination (`offset`)
 * - Le critère de tri (`sortBy`)
 */
export const useRankingStore = create<RankingState>((set, get) => ({
    users: [],
    loading: false,
    error: null,
    hasMore: true,
    offset: 0,
    sortBy: "co2",
    userId: null,

    /**
     * Charge plus d'utilisateurs depuis le service.
     * Accumule les résultats au lieu de les remplacer.
     *
     * @example
     * ```ts
     * const rankingStore = useRankingStore.getState();
     * await rankingStore.fetchMore();
     * ```
     */
    fetchMore: async () => {
        const { loading, hasMore, offset, sortBy, userId } = get();

        if (loading || !hasMore) return;

        set({ loading: true, error: null });

        try {
            const result = await getUserRanks(offset, PAGE_SIZE, sortBy, userId);
            const newUsers = result?.users || [];
            const contextUsers = result?.contextUsers || [];
            const moreAvailable = result?.hasMore ?? false;

            set(state => {
                const existingIds = new Set(state.users.map(u => u.id));
                const uniqueNewUsers = newUsers.filter(u => !existingIds.has(u.id));

                let allNewUsers = uniqueNewUsers;

                // Si on a des contextUsers (et que c'est le premier chargement avec offset=0)
                if (contextUsers.length > 0 && offset === 0) {
                    // Créer un séparateur
                    const separator: any = {
                        id: 'separator',
                        username: '...',
                        xp: 0,
                        monthly_avg: null,
                        previous_month_avg: null,
                        effort: null,
                        rank: -1,
                        isSeparator: true
                    };

                    // Filtrer les contextUsers pour ne pas dupliquer ceux déjà dans top 10
                    const uniqueContextUsers = contextUsers.filter(u => !existingIds.has(u.id));

                    allNewUsers = [...uniqueNewUsers, separator, ...uniqueContextUsers];
                }

                return {
                    users: [...state.users, ...allNewUsers],
                    offset: state.offset + newUsers.length,
                    hasMore: moreAvailable,
                    loading: false,
                };
            });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message, loading: false });
        }
    },

    /**
     * Change le critère de tri et réinitialise les données
     */
    setSortBy: async (sortBy: "co2" | "effort") => {
        const currentSortBy = get().sortBy;

        if (currentSortBy === sortBy) return;

        set({
            sortBy,
            users: [],
            offset: 0,
            hasMore: true,
            loading: false,
            error: null
        });

        await get().fetchMore();
    },

    /**
     * Réinitialise le store à son état initial
     */
    reset: () => set({
        users: [],
        loading: false,
        error: null,
        hasMore: true,
        offset: 0
    }),

    /**
     * Définit l'ID de l'utilisateur actuel
     */
    setUserId: (userId: string | null) => set({ userId }),
}));