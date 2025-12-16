export interface ChallengeLeaderboardEntry {
    rank: number;
    idUser: string;
    name: string | null;
    lastname: string | null;
    username: string | null;
    totalChallengesCompleted: number;
    currentStreak: number;
    lastValidationDate: string | null; // ISO 8601
}
