import { create } from "zustand";
import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";
import { getCompanyRanking } from "@/api/companyRankingService.ts";

interface CompanyRankingState {
    companies: CompanyRank[];
    loading: boolean;
    error: string | null;
    hasMore: boolean;
    offset: number;
    fetchMore: () => Promise<void>;
    reset: () => void;
}

const PAGE_SIZE = 20;

/**
 * Zustand store pour gérer le classement des entreprises avec scroll infini.
 *
 * Ce store gère :
 * - La liste des entreprises (`companies`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - L'indicateur s'il reste des données (`hasMore`)
 * - L'offset actuel pour la pagination (`offset`)
 */
export const useCompanyRankingStore = create<CompanyRankingState>((set, get) => ({
    companies: [],
    loading: false,
    error: null,
    hasMore: true,
    offset: 0,

    /**
     * Charge plus d'entreprises depuis le service.
     * Accumule les résultats au lieu de les remplacer.
     *
     * @example
     * ```ts
     * const companyStore = useCompanyRankingStore.getState();
     * await companyStore.fetchMore();
     * ```
     */
    fetchMore: async () => {
        const { loading, hasMore, offset } = get();

        if (loading || !hasMore) return;

        set({ loading: true, error: null });

        try {
            const result = await getCompanyRanking(offset, PAGE_SIZE);
            const newCompanies = result?.companies || [];
            const moreAvailable = result?.hasMore ?? false;

            set(state => {
                const existingIds = new Set(state.companies.map(c => c.id));
                const uniqueNewCompanies = newCompanies.filter(c => !existingIds.has(c.id));

                return {
                    companies: [...state.companies, ...uniqueNewCompanies],
                    offset: state.offset + newCompanies.length,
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
     * Réinitialise le store à son état initial
     */
    reset: () => set({
        companies: [],
        loading: false,
        error: null,
        hasMore: true,
        offset: 0
    }),
}));