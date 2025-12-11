import type {EvolutionPoint} from "@/domain/interfaces/EvolutionPoint.ts";

export interface EvolutionState {
    data: EvolutionPoint[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchEvolutionData: (userId: string, includeSimulation?: boolean) => Promise<void>;
    reset: () => void;
}