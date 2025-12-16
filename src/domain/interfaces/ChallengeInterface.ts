export interface ChallengeInterface {
    idChallenge: number;
    name: string;
    isGlobal: boolean;
    description: string;
    startDateTime: Date;
    endDateTime: Date;
    objective: number;
    isDraft: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
