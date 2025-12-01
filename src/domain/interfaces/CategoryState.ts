import type {CategoryData} from "@/domain/interfaces/CategoryData.ts";

export interface CategoryState {
    data: CategoryData[];
    loading: boolean;
    error: string | null;
    lastParams: { userId: string; includeSimulation: boolean } | null;
    fetchCategoryData: (userId: string, includeSimulation?: boolean) => Promise<void>;
    reset: () => void;
}