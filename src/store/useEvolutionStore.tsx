import { create } from "zustand";
import { EvolutionService, type EvolutionPoint } from "@/domain/EvolutionService.tsx";

interface EvolutionState {
    data: EvolutionPoint[];
    loading: boolean;
    error: string | null;
    hasFetched: boolean;
    fetchEvolutionData: (userId: string) => Promise<void>;
}

export const useEvolutionStore = create<EvolutionState>((set, get) => ({
    data: [],
    loading: false,
    error: null,
    hasFetched: false,

    fetchEvolutionData: async (userId: number) => {
        // ✅ Empêche de recharger plusieurs fois inutilement
        if (get().hasFetched) return;

        set({ loading: true, error: null });
        try {
            const results = await EvolutionService.getEvolutionData(userId);
            set({ data: results, hasFetched: true });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : typeof err === "string" ? err : JSON.stringify(err);
            set({ error: message });
        } finally {
            set({ loading: false });
        }
    },
}));
