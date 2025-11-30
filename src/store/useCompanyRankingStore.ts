import { create } from "zustand";
import type { CompanyRank } from "@/domain/interfaces/CompanyRank.ts";
import type { CompanyRankingState } from "@/domain/interfaces/CompanyRankingState.ts";
import { getCompanyRanking } from "@/api/companyRankingService.ts";

export const useCompanyRankingStore = create<CompanyRankingState>((set, get) => ({
    companies: [],
    loading: false,
    error: null,
    hasFetched: false,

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
