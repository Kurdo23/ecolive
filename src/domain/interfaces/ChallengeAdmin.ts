import type { Badge } from "./Badge";

export interface ChallengeAdmin {
    idChallenge: number;
    name: string;
    description: string;
    startDateTime: Date;
    endDateTime: Date;
    objective: number; // Pourcentage de réduction CO2
    experience: number; // Points d'expérience
    isDraft: boolean;
    isActive: boolean;
    isGlobal: boolean;
    createdAt: Date;
    updatedAt: Date;
    badge?: Badge;
}
