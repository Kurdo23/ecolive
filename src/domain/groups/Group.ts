export interface Group {
    idGroup: number;
    name: string;
    description: string | null;
    logo: string | null;
    isPublic: boolean;
    isCertified: boolean;
    isSoftDelete:boolean;
    timestamp:string;
}
