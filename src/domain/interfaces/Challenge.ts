export interface Challenge {
    idChallenge: number;
    idGroup: number;
    name: string;
    description: string | null;
    startDateTime: string; // ISO 8601
    endDateTime: string; // ISO 8601
    objective: number; // Pourcentage de réduction (1-100)
    isActive: boolean;
    createdAt: string; // ISO 8601
    updatedAt: string; // ISO 8601
}
