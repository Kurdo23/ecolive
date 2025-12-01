import type {UserRank} from "@/domain/interfaces/UserRank.ts";

export interface RankingState {
    users: UserRank[];
    loading: boolean;
    error: string | null;
    hasFetched: boolean;
    fetchUserRanks: () => Promise<void>;
}