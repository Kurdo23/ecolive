export interface ChallengeInterface {
    idChallenge: number;
    name: string | null;
    isGlobal: boolean;
    description: string | null;
    startDateTime : Date;
    endDateTime : Date;
    objective: number;
    isDraft: boolean;
    isActive: boolean;
    goal: string;
    createdAt: Date;
    updatedAt: Date;
    idGroup: string;
}