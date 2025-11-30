import type {ComparisonData} from "@/domain/interfaces/ComparisonData.ts";

export interface ComparisonState {
    data: ComparisonData[];
    loading: boolean;
    error: string | null;
    fetchComparisonData: (userId: string) => Promise<void>;
    reset: () => void;
}