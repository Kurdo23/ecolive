import type {Badge} from "@/domain/interfaces/Badge.ts";

export interface ChallengeAdmin {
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
    experience: number;
    badge?: Badge | null;

}
