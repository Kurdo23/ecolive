import { create } from "zustand";
import type {EvolutionPoint} from "@/domain/interfaces/EvolutionPoint.ts";
import type {EvolutionState} from "@/domain/interfaces/EvolutionState.ts";

export const useEvolutionStore = create<EvolutionState>((set, get) => ({
    data: [],
    loading: false,
    error: null,
    lastParams: null,

    fetchEvolutionData: async (userId: string, includeSimulation: boolean = false) => {
        const currentParams = { userId, includeSimulation };
        const lastParams = get().lastParams;

        if (lastParams && lastParams.userId === userId && lastParams.includeSimulation === includeSimulation) {
            return;
        }

        set({ loading: true, error: null });

        try {
            const response = await fetch(`${import.meta.env.VITE_SUPABASE_FUNCTIONS_URL}/getEvolution`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                },
                body: JSON.stringify({ userId, includeSimulation }),
            });

            if (!response.ok) throw new Error(`Erreur HTTP ${response.status}`);

            const results: EvolutionPoint[] = await response.json();
            set({ data: results, lastParams: currentParams });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
