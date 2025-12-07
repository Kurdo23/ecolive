export interface GroupMember {
    idGroup: number;
    idUser: string;
    isModerator: boolean | null;
    name: string | null;
    lastname: string | null;
    username: string | null;
}