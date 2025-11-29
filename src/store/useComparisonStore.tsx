
import { create } from "zustand";

interface ComparisonData {
    name: string;
    actuel: number;
    precedent: number;
}

interface ComparisonState {
    data: ComparisonData[];
    loading: boolean;
    error: string | null;
    fetchComparisonData: (userId: string) => Promise<void>;
    reset: () => void;
}

export const useComparisonStore = create<ComparisonState>((set) => ({
    data: [],
    loading: false,
    error: null,

    fetchComparisonData: async (userId: string) => {
        set({ loading: true, error: null, data: [] }); // ✅ Reset avant fetch
        try {
            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getComparison`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                    },
                    body: JSON.stringify({ userId }),
                }
            );

            if (!response.ok) {
                throw new Error(`Erreur HTTP ${response.status}`);
            }

            const results: ComparisonData[] = await response.json();

            // ✅ Si l'API renvoie [], injecter des catégories par défaut
            if (!results || results.length === 0) {
                const defaultCategories = [
                    { name: "Transport", actuel: 0, precedent: 0 },
                    { name: "Alimentation", actuel: 0, precedent: 0 },
                    { name: "Logement", actuel: 0, precedent: 0 },
                    { name: "Consommation", actuel: 0, precedent: 0 },
                ];
                set({ data: defaultCategories, loading: false });
            } else {
                set({ data: results, loading: false });
            }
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

    reset: () => set({ data: [], loading: false, error: null }),
}));
