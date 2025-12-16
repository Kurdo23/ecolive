export interface ChallengeInterface {
    name: string;
    isGlobal: boolean;
    description: string;
    startDateTime : Date;
    endDateTime : Date;
    objective: number;
    isDraft: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}