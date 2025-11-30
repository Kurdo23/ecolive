import { create } from "zustand";
import type {CompanyRank} from "@/domain/interfaces/CompanyRank.ts";
import type {CompanyRankingState} from "@/domain/interfaces/CompanyRankingState.ts";

export const useCompanyRankingStore = create<CompanyRankingState>((set, get) => ({
    companies: [],
    loading: false,
    error: null,
    hasFetched: false,

    fetchCompanies: async () => {
        if (get().hasFetched) return;
        set({ loading: true, error: null });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getCompanyRanking`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const data: CompanyRank[] = await response.json();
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
