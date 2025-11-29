
import { create } from "zustand";

interface EvolutionPoint {
    date: string;
    empreinte: number;
}

interface EvolutionState {
    data: EvolutionPoint[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchEvolutionData: (userId: string, includeSimulation?: boolean) => Promise<void>;
}

export const useEvolutionStore = create<EvolutionState>((set, get) => ({
    data: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchEvolutionData: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        // ✅ Si les paramètres n'ont pas changé, on ne refait pas la requête
        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            // ✅ Choisir la bonne Edge Function
            const endpoint = includeSimulation ? "getEvolutionWithSimulation" : "getEvolution";

            const response = await fetch(
                `${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/${endpoint}`,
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

            const results: EvolutionPoint[] = await response.json();
            set({ data: results, lastParams: currentParams });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
