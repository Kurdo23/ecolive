import type {Group} from "@/domain/interfaces/Group.ts";

export interface GroupWithRelations extends Group {
    members: {
        idUser: string;
        name: string | null;
        lastname: string | null;
        username: string | null;
        isModerator: boolean | null;
    }[];
    challenges: {
        idChallenge: number;
        name: string | null;
        description: string | null;
        startDateTime: string | null;
        endDateTime: string | null;
        objective: number | null;
    }[];
}
