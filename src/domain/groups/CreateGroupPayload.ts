export type CreateGroupPayload = {
    name: string;
    description?: string;
    logo?: string;
    isPublic: boolean;
    isCertified: boolean;
    isSoftDelete:boolean;
    timestamp:string;
};
