export interface ChallengeParticipation {
    idParticipation: number;
    idChallenge: number;
    idUser: string;
    idGroup: number;
    joinedAt: string; // ISO 8601
    isValidated: boolean;
    completedDate: string | null; // ISO 8601
}
