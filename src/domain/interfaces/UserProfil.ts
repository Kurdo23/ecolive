export interface UserProfil {
    idUser: string;
    name: string;
    lastname?: string;
    email: string;
    username?: string;
    xp?: number;
    isadmin?: boolean;
    dateinscription?: Date;
    lastmodified?: Date;
    isSoftDelete?: boolean;
    last_sign_in_at?: Date;
    avatar?: string;
    first_login: boolean;
    profile_modification_required?: boolean;
    profile_modification_reason?: string;
}