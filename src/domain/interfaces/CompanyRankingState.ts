import type {CompanyRank} from "@/domain/interfaces/CompanyRank.ts";

export interface CompanyRankingState {
    companies: CompanyRank[];
    loading: boolean;
    error: string | null;
    hasFetched: boolean;
    fetchCompanies: () => Promise<void>;
}