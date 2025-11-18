import { create } from "zustand";
import { CompanyRankingService } from "@/domain/CompanyRankingService";
import type { CompanyRank } from "@/domain/Interfaces/CompanyRank.ts";

interface CompanyRankingState {
    companies: CompanyRank[];
    loading: boolean;
    error: string | null;
    hasFetched: boolean;
    fetchCompanies: () => Promise<void>;
}

export const useCompanyRankingStore = create<CompanyRankingState>((set, get) => ({
    companies: [],
    loading: false,
    error: null,
    hasFetched: false,

    fetchCompanies: async () => {
        if (get().hasFetched) return; // Évite les appels multiples
        set({ loading: true, error: null });
        try {
            const data = await CompanyRankingService.getCertifiedCompanies();
            set({ companies: data, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));