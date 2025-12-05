import { create } from "zustand";
import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";
import type { CompanyRankingState } from "@/domain/interfaces/CompanyRankingState.ts";
import { getCompanyRanking } from "@/api/companyRankingService.ts";

/**
 * Zustand store pour gérer le classement des entreprises.
 *
 * Ce store gère :
 * - La liste des entreprises et leur position dans le classement (`companies`)
 * - L'état de chargement (`loading`)
 * - Les erreurs éventuelles (`error`)
 * - L'indicateur `hasFetched` pour éviter des requêtes redondantes
 */
export const useCompanyRankingStore = create<CompanyRankingState>((set, get) => ({
    /** Liste des entreprises et leur classement */
    companies: [],
    /** Indique si le store est en cours de chargement */
    loading: false,
    /** Message d'erreur en cas de problème */
    error: null,
    /** Indique si le classement a déjà été récupéré */
    hasFetched: false,

    /**
     * Récupère le classement des entreprises depuis le service `companyRankingService`.
     *
     * Si le classement a déjà été récupéré (`hasFetched`), la requête est ignorée.
     *
     * @example
     * ```ts
     * const companyStore = useCompanyRankingStore.getState();
     * await companyStore.fetchCompanies();
     * console.log(companyStore.companies);
     * ```
     */
    fetchCompanies: async () => {
        if (get().hasFetched) return;

        set({ loading: true, error: null });

        try {
            const data: CompanyRank[] = await getCompanyRanking();
            set({ companies: data, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : JSON.stringify(err);

            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
