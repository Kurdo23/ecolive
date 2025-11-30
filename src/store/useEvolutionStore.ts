import { create } from "zustand";
import type { EvolutionPoint } from "@/domain/interfaces/EvolutionPoint.ts";
import type { EvolutionState } from "@/domain/interfaces/EvolutionState.ts";
import { getEvolutionData } from "@/api/evolutionService.ts";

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
            const results: EvolutionPoint[] = await getEvolutionData(userId, includeSimulation);
            set({ data: results, lastParams: currentParams });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },

    reset: () => set({ data: [], loading: false, error: null, lastParams: null }),
}));
