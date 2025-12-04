export interface Group {
    idGroup: number;
    name: string;
    description: string | null;
    logo: string | null;
    isPublic: boolean;
    isCertified: boolean;
    isVisible: boolean;
    isSoftDelete:boolean;
    timestamp:string;
    memberCount?: number; // Nombre de membres (retourné par l'API)
}
