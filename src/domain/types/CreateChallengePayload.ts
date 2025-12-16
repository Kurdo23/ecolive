export type CreateChallengePayload = {
    idGroup: number;
    name: string;
    description?: string;
    startDateTime: string; // ISO 8601
    endDateTime: string; // ISO 8601
    objective: number; // Pourcentage (1-100)
};
