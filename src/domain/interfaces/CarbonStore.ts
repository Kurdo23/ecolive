import type {CategoryData} from "@/domain/interfaces/CategoryData.ts";

export interface CarbonStore {
    categories: CategoryData[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchCarbonSummary: (userId: string, includeSimulation?: boolean) => Promise<void>;
    reset: () => void;
}