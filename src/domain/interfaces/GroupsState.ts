import type { Group } from "./Group";
import type { GroupWithRelations } from "./GroupWithRelations";
import type { CreateGroupPayload } from "@/domain/types/CreateGroupPayload";
import type { JoinStatus } from "@/domain/types/JoinStatus";

/**
 * Interface pour le store Zustand de gestion des groupes
 */
export interface GroupsState {
    // Données principales
    groups: Group[];
    currentGroup: GroupWithRelations | null;

    // États de chargement
    isLoadingList: boolean;
    isLoadingDetails: boolean;
    isLoadingAction: boolean;

    // Erreurs
    listError: string | null;
    detailsError: string | null;
    actionError: string | null;

    // Actions
    fetchGroups: () => Promise<void>;
    fetchGroupById: (idGroup: number) => Promise<void>;
    createGroup: (payload: CreateGroupPayload) => Promise<Group>;
    joinGroup: (idGroup: number) => Promise<JoinStatus>;
    leaveGroup: (idGroup: number, newModeratorId?: string) => Promise<void>;

    // Utilitaires
    clearErrors: () => void;
    resetStore: () => void;
}
