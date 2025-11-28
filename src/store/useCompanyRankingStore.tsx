
import { create } from "zustand";

interface CompanyRank {
    id: string;
    name: string;
    totalCarbon: number;
}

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
        if (get().hasFetched) return; // ✅ Évite les appels multiples
        set({ loading: true, error: null });

        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getCompanyRanking`,
                {
                    method: "POST", // Même si pas de body, POST est recommandé pour Edge Functions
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
